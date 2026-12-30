//! The serial connection to the board.
//!
//! One thread owns the port. It opens it, reads it, and reopens it when the
//! link goes bad. Every event carries the generation of the link that sent
//! it, so nothing an old link still has to say can be mistaken for the
//! current one.

use std::{
    io,
    sync::{
        Arc,
        atomic::{AtomicBool, Ordering},
        mpsc::Sender,
    },
    thread::{self, JoinHandle},
    time::{Duration, Instant},
};

use serde::{Deserialize, Serialize};
use serialport::SerialPort;

use crate::{
    domain::protocol::{Frame, FrameReader},
    engine::Event,
};

const READ_TIMEOUT: Duration = Duration::from_millis(250);
/// A port that goes quiet is dead even when Windows reports no error. It
/// happens after sleep and during a slow boot. The limit is long enough for a
/// board to sit through its bootloader after a reset.
const SILENCE_LIMIT: Duration = Duration::from_secs(5);
/// Upper bound for the wait for a first frame, which doubles on every attempt.
const MAX_FIRST_FRAME_WAIT: Duration = Duration::from_secs(60);
const RETRY_FAST: Duration = Duration::from_secs(1);
const RETRY_SLOW: Duration = Duration::from_secs(3);
/// How long after starting a dropped link is retried even with auto-reconnect
/// off: USB devices come and go while Windows boots or wakes up.
const SETTLE_TIME: Duration = Duration::from_secs(120);

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LinkConfig {
    pub port: String,
    pub baud_rate: u32,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum LinkError {
    PortMissing(String),
    PortBusy(String),
    /// The port is open but no usable frames arrive.
    Silent(String),
    Other(String),
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub enum LinkState {
    /// The user has not asked for a connection.
    #[default]
    Off,
    Connecting,
    Live,
    /// Not connected; another attempt follows.
    Retrying(LinkError),
    /// Not connected and nothing happens until the user reconnects.
    Failed(LinkError),
}

impl LinkState {
    pub fn is_live(&self) -> bool {
        *self == Self::Live
    }
}

#[derive(Debug)]
pub struct Link {
    pub config: LinkConfig,
    stop: Arc<AtomicBool>,
    reconnect: Arc<AtomicBool>,
    thread: Option<JoinHandle<()>>,
}

impl Link {
    /// Starts connecting. `previous` is shut down first, on the new thread:
    /// a port can only be open once, so opening it before the old handle is
    /// closed fails with "access denied".
    pub fn start(
        config: LinkConfig,
        reconnect: bool,
        generation: u32,
        events: Sender<Event>,
        previous: Option<Link>,
    ) -> Self {
        let reconnect = Arc::new(AtomicBool::new(reconnect));
        let stop = Arc::new(AtomicBool::new(false));
        if let Some(previous) = &previous {
            previous.stop();
        }
        let worker = Worker {
            config: config.clone(),
            reconnect: Arc::clone(&reconnect),
            generation,
            events,
            stop: Arc::clone(&stop),
            started: Instant::now(),
        };
        let thread = thread::Builder::new()
            .name("serial".into())
            .stack_size(128 * 1024)
            .spawn(move || {
                drop(previous);
                worker.run();
            })
            .map_err(|err| log::error!("cannot start the serial thread: {err}"))
            .ok();
        Self {
            config,
            stop,
            reconnect,
            thread,
        }
    }

    /// Changes what happens when a working board is unplugged.
    pub fn set_reconnect(&self, reconnect: bool) {
        self.reconnect.store(reconnect, Ordering::Relaxed);
    }

    /// Asks the link to close without waiting for it. Keep the link around and
    /// pass it to the next [`Link::start`].
    pub fn stop(&self) {
        self.stop.store(true, Ordering::Relaxed);
        if let Some(thread) = &self.thread {
            thread.thread().unpark();
        }
    }
}

impl Drop for Link {
    /// Returns once the port is closed.
    fn drop(&mut self) {
        self.stop();
        if let Some(thread) = self.thread.take() {
            let _ = thread.join();
        }
    }
}

struct Worker {
    config: LinkConfig,
    reconnect: Arc<AtomicBool>,
    generation: u32,
    events: Sender<Event>,
    stop: Arc<AtomicBool>,
    started: Instant,
}

impl Worker {
    fn run(self) {
        let mut attempts = 0u32;
        let mut first_frame_wait = SILENCE_LIMIT;
        while !self.stopped() {
            if attempts == 0 {
                self.report(LinkState::Connecting);
            }
            let mut was_live = false;
            let error = match self.open() {
                Ok(mut port) => match self.read(port.as_mut(), first_frame_wait, &mut was_live) {
                    Some(error) => error,
                    None => return,
                },
                Err(error) => error,
            };
            log::warn!("{}: {error:?}", self.config.port);
            attempts = if was_live { 1 } else { attempts + 1 };
            first_frame_wait = match (&error, was_live) {
                (LinkError::Silent(_), false) => (first_frame_wait * 2).min(MAX_FIRST_FRAME_WAIT),
                _ => SILENCE_LIMIT,
            };

            // Unplugging a working board is the one case the auto-reconnect
            // setting is about. A board that is not there yet, or a port that
            // went quiet, always gets another chance.
            let unplugged = was_live && !matches!(error, LinkError::Silent(_));
            let reconnect = self.reconnect.load(Ordering::Relaxed);
            if unplugged && !reconnect && self.started.elapsed() > SETTLE_TIME {
                self.report(LinkState::Failed(error));
                return;
            }
            self.report(LinkState::Retrying(error));
            self.sleep(if attempts <= 30 {
                RETRY_FAST
            } else {
                RETRY_SLOW
            });
        }
    }

    fn open(&self) -> Result<Box<dyn SerialPort>, LinkError> {
        let port = &self.config.port;
        serialport::new(port, self.config.baud_rate)
            .timeout(READ_TIMEOUT)
            // Boards with native USB only talk while DTR is set.
            .dtr_on_open(true)
            .open()
            .map_err(|err| match err.kind() {
                serialport::ErrorKind::NoDevice => LinkError::PortMissing(port.clone()),
                serialport::ErrorKind::Io(io::ErrorKind::NotFound) => {
                    LinkError::PortMissing(port.clone())
                }
                serialport::ErrorKind::Io(io::ErrorKind::PermissionDenied) => {
                    LinkError::PortBusy(port.clone())
                }
                _ => LinkError::Other(err.to_string()),
            })
    }

    /// Reads until the link breaks, or returns `None` once asked to stop.
    fn read(
        &self,
        port: &mut dyn SerialPort,
        first_frame_wait: Duration,
        live: &mut bool,
    ) -> Option<LinkError> {
        let mut reader = FrameReader::default();
        let mut buffer = [0u8; 256];
        let mut last_frame = Instant::now();
        let mut cadence = Cadence::default();
        loop {
            let read = port.read(&mut buffer);
            if self.stopped() {
                return None;
            }
            match read {
                Ok(0) => return Some(LinkError::Other("the port was closed".into())),
                Ok(len) => {
                    // Only the newest frame of a chunk matters.
                    let mut newest: Option<Frame> = None;
                    reader.push(&buffer[..len], |frame| newest = Some(frame));
                    if let Some(frame) = newest {
                        last_frame = Instant::now();
                        cadence.tick(last_frame);
                        if !std::mem::replace(live, true) {
                            self.report(LinkState::Live);
                        }
                        self.send(Event::Frame(self.generation, frame));
                    }
                }
                Err(err) if err.kind() == io::ErrorKind::TimedOut => {}
                Err(err) if err.kind() == io::ErrorKind::Interrupted => {}
                Err(err) => return Some(LinkError::Other(err.to_string())),
            }
            let limit = match *live {
                false => first_frame_wait,
                true if cadence.is_steady() => SILENCE_LIMIT,
                true => continue,
            };
            if last_frame.elapsed() > limit {
                return Some(LinkError::Silent(self.config.port.clone()));
            }
        }
    }

    fn stopped(&self) -> bool {
        self.stop.load(Ordering::Relaxed)
    }

    fn sleep(&self, duration: Duration) {
        let until = Instant::now() + duration;
        while let Some(left) = until.checked_duration_since(Instant::now()) {
            if self.stopped() {
                return;
            }
            thread::park_timeout(left);
        }
    }

    fn report(&self, state: LinkState) {
        self.send(Event::Link(self.generation, state));
    }

    fn send(&self, event: Event) {
        let _ = self.events.send(event);
    }
}

/// Tells boards that stream constantly, as stock deej firmware does, from ones
/// that only report changes. For the latter, silence is normal.
#[derive(Debug, Default)]
struct Cadence {
    first: Option<Instant>,
    frames: u32,
}

impl Cadence {
    const SAMPLES: u32 = 20;

    fn tick(&mut self, now: Instant) {
        if self.frames >= Self::SAMPLES {
            return;
        }
        let first = *self.first.get_or_insert(now);
        self.frames += 1;
        if self.frames == Self::SAMPLES && now - first > SILENCE_LIMIT {
            *self = Self::default();
        }
    }

    fn is_steady(&self) -> bool {
        self.frames >= Self::SAMPLES
    }
}

/// The port to use when none is selected: the only USB one, if that is clear.
pub fn obvious_port() -> Option<String> {
    let mut ports = serialport::available_ports()
        .ok()?
        .into_iter()
        .filter(|port| matches!(port.port_type, serialport::SerialPortType::UsbPort(_)));
    let port = ports.next()?;
    ports.next().is_none().then_some(port.port_name)
}

/// Serial ports present right now, in natural order (COM3 before COM10).
pub fn available_ports() -> Vec<String> {
    let mut ports = serialport::available_ports()
        .map_err(|err| log::warn!("cannot list serial ports: {err}"))
        .unwrap_or_default()
        .into_iter()
        .map(|port| port.port_name)
        .collect::<Vec<_>>();
    ports.sort_by_key(|name| (name.len(), name.clone()));
    ports.dedup();
    ports
}

#[cfg(test)]
mod tests {
    use super::*;

    fn steady_after(frames: u32, gap: Duration) -> bool {
        let start = Instant::now();
        let mut cadence = Cadence::default();
        (0..frames).for_each(|index| cadence.tick(start + gap * index));
        cadence.is_steady()
    }

    #[test]
    fn only_constant_streams_are_watched_for_silence() {
        assert!(steady_after(30, Duration::from_millis(33)));
        assert!(!steady_after(5, Duration::from_millis(33)));
        assert!(!steady_after(200, Duration::from_secs(2)));
    }
}
