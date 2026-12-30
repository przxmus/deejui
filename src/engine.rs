//! The heart of the background process: one thread that sleeps until something
//! happens, and owns all state.

use std::{
    path::Path,
    sync::mpsc::{Receiver, RecvTimeoutError, Sender},
    time::Duration,
};

use crate::{
    audio::{self, Audio, AudioChange},
    autostart,
    domain::{
        protocol::{Frame, Reading},
        settings::Settings,
    },
    host::Tray,
    i18n,
    ipc::{Level, ToHost, ToUi},
    link::{self, Link, LinkConfig, LinkState},
    mixer::Mixer,
    store::{self, Store},
    window_process::WindowProcess,
};

/// The audio service can start after us at boot.
const AUDIO_RETRY: Duration = Duration::from_secs(2);

#[derive(Debug)]
#[expect(
    clippy::large_enum_variant,
    reason = "frames are frequent and must not allocate"
)]
pub enum Event {
    /// From the link with the given generation.
    Frame(u32, Frame),
    Link(u32, LinkState),
    Audio(AudioChange),
    DisplaysChanged,
    /// The computer woke up.
    Resumed,
    ShowWindow,
    Window(ToHost),
    WindowClosed(u32),
}

pub struct Engine {
    store: Store,
    settings: Settings,
    mixer: Mixer,
    audio: Option<Audio>,
    link: Option<Link>,
    link_state: LinkState,
    generation: u32,
    /// The user wants a connection. Only they can change that; errors do not.
    connected: bool,
    window: Option<WindowProcess>,
    sampling: bool,
    tray: Tray,
    events: Sender<Event>,
}

impl Engine {
    pub fn new(store: Store, settings: Settings, tray: Tray, events: Sender<Event>) -> Self {
        let mut mixer = Mixer::default();
        mixer.configure(&settings);
        Self {
            store,
            settings,
            mixer,
            audio: None,
            link: None,
            link_state: LinkState::Off,
            generation: 0,
            connected: false,
            window: None,
            sampling: false,
            tray,
            events,
        }
    }

    pub fn run(mut self, inbox: &Receiver<Event>) {
        audio::init_com();
        self.start_audio();
        self.connect();
        loop {
            let first = if self.audio.is_some() {
                inbox.recv().map_err(|_| RecvTimeoutError::Disconnected)
            } else {
                inbox.recv_timeout(AUDIO_RETRY)
            };
            match first {
                Ok(first) => self.process(std::iter::once(first).chain(inbox.try_iter())),
                Err(RecvTimeoutError::Timeout) => {}
                Err(RecvTimeoutError::Disconnected) => return,
            }
            if self.audio.is_none() {
                self.start_audio();
            }
        }
    }

    /// Handles a batch. Of the frames and audio changes only the outcome
    /// counts, so falling behind costs nothing.
    fn process(&mut self, events: impl Iterator<Item = Event>) {
        let mut newest = None;
        let mut audio_change = None;
        for event in events {
            match event {
                Event::Frame(generation, frame) if generation == self.generation => {
                    if self.sampling {
                        self.send_samples(&frame);
                    }
                    newest = Some(frame);
                }
                Event::Link(generation, state) if generation == self.generation => {
                    self.set_link_state(state);
                }
                // A link that was already replaced or stopped.
                Event::Frame(..) | Event::Link(..) => {}
                Event::Audio(AudioChange::Devices) => audio_change = Some(AudioChange::Devices),
                Event::Audio(AudioChange::Sessions) => {
                    audio_change.get_or_insert(AudioChange::Sessions);
                }
                Event::DisplaysChanged => {
                    if let Some(audio) = &mut self.audio {
                        audio.displays_changed(&self.mixer);
                    }
                }
                Event::Resumed => self.resume(),
                Event::ShowWindow => self.show_window(),
                Event::Window(message) => self.handle_window(message),
                Event::WindowClosed(id) => {
                    if self.window.as_ref().is_some_and(|window| window.id == id) {
                        self.window = None;
                        self.sampling = false;
                    }
                }
            }
        }

        if let (Some(change), Some(audio)) = (audio_change, &mut self.audio) {
            audio.refresh(change, &self.mixer);
        }
        if let Some(frame) = newest
            && self.mixer.frame(&frame)
        {
            if let Some(audio) = &mut self.audio {
                audio.apply(&self.mixer);
            }
            self.send_levels();
        }
    }

    fn start_audio(&mut self) {
        match Audio::new(self.events.clone()) {
            Ok(mut audio) => {
                audio.refresh(AudioChange::Devices, &self.mixer);
                self.audio = Some(audio);
            }
            Err(err) => log::warn!("audio is not available yet: {err}"),
        }
    }

    fn connect(&mut self) {
        if self.settings.serial.com_port.is_none()
            && let Some(port) = link::obvious_port()
        {
            self.settings.serial.com_port = Some(port);
            self.save();
            self.send(ToUi::Settings(Box::new(self.settings.clone())));
        }
        let Some(port) = self.settings.serial.com_port.clone() else {
            return;
        };

        self.connected = true;
        self.generation += 1;
        self.link = Some(Link::start(
            LinkConfig {
                port,
                baud_rate: self.settings.serial.baud_rate,
            },
            self.settings.serial.reconnect,
            self.generation,
            self.events.clone(),
            self.link.take(),
        ));
        self.set_link_state(LinkState::Connecting);
    }

    fn disconnect(&mut self) {
        self.connected = false;
        self.generation += 1;
        // Kept, so that the next connect waits for the port to be closed.
        if let Some(link) = &self.link {
            link.stop();
        }
        self.set_link_state(LinkState::Off);
    }

    /// Port and audio handles do not reliably survive sleep, and neither
    /// reports it. Starting over is quick and always right.
    fn resume(&mut self) {
        log::info!("resumed from sleep");
        self.audio = None;
        if self.connected {
            self.connect();
        }
    }

    fn set_link_state(&mut self, state: LinkState) {
        if state != self.link_state {
            log::info!("link: {state:?}");
            self.link_state = state;
            self.tray.update(self.link_state.is_live());
            self.send(ToUi::Link(self.link_state.clone()));
        }
    }

    fn show_window(&mut self) {
        if self.window.is_none() {
            match WindowProcess::spawn(self.events.clone()) {
                Ok(window) => self.window = Some(window),
                Err(err) => return log::error!("cannot open the window: {err:#}"),
            }
            self.send(ToUi::Settings(Box::new(self.settings.clone())));
            self.send(ToUi::Link(self.link_state.clone()));
            self.send_levels();
        }
        if let Some(window) = &self.window {
            window.focus();
        }
    }

    fn handle_window(&mut self, message: ToHost) {
        match message {
            ToHost::Save(settings) => self.change_settings(*settings),
            ToHost::Connect => self.connect(),
            ToHost::Disconnect => self.disconnect(),
            ToHost::Sample(on) => self.sampling = on,
            ToHost::Update(installer) => self.update(&installer),
        }
    }

    fn change_settings(&mut self, mut settings: Settings) {
        settings.sanitize();
        let old = std::mem::replace(&mut self.settings, settings);
        self.save();

        let new = &self.settings;
        if old.start_on_boot != new.start_on_boot {
            sync_autostart(new);
        }
        if old.language != new.language {
            i18n::set_locale(new.language.as_deref());
            self.tray.update(self.link_state.is_live());
        }
        if !same_mixing(&old, new) {
            self.mixer.configure(new);
            if let Some(audio) = &mut self.audio {
                audio.reconfigure(&self.mixer);
            }
            self.send_levels();
        }

        let serial = &self.settings.serial;
        if let Some(link) = &self.link {
            link.set_reconnect(serial.reconnect);
            let moved = serial.com_port.as_ref() != Some(&link.config.port)
                || serial.baud_rate != link.config.baud_rate;
            match (&serial.com_port, moved && self.connected) {
                (Some(_), true) => self.connect(),
                (None, true) => self.disconnect(),
                (_, false) => {}
            }
        }
    }

    fn save(&self) {
        if let Err(err) = self.store.save(&self.settings) {
            log::error!("cannot save settings: {err:#}");
        }
    }

    fn update(&mut self, installer: &Path) {
        // The same switches the Tauri updater used: passive, relaunch.
        match std::process::Command::new(installer)
            .args(["/P", "/R", "/UPDATE"])
            .spawn()
        {
            Ok(_) => {
                self.window = None;
                self.tray.quit();
            }
            Err(err) => log::error!("cannot run {}: {err}", installer.display()),
        }
    }

    fn send(&self, message: ToUi) {
        if let Some(window) = &self.window {
            window.send(message);
        }
    }

    fn send_levels(&self) {
        if let Some(window) = &self.window {
            let levels = self
                .mixer
                .channels()
                .map(|channel| Level {
                    level: channel.level,
                    muted: channel.muted,
                })
                .collect();
            window.send_levels(levels);
        }
    }

    fn send_samples(&self, frame: &Frame) {
        let samples = frame.readings().iter().map(|reading| match reading {
            Reading::Level(level) => Some(*level),
            Reading::Muted => None,
        });
        self.send(ToUi::Samples(samples.collect()));
    }
}

/// Whether two settings give every target the same volume.
fn same_mixing(a: &Settings, b: &Settings) -> bool {
    a.slider_targets == b.slider_targets
        && a.excluded_from_unmapped == b.excluded_from_unmapped
        && a.invert_sliders == b.invert_sliders
        && a.use_exponential_volume == b.use_exponential_volume
        && a.exponential_volume_factor == b.exponential_volume_factor
        && a.serial.mixer_calibration == b.serial.mixer_calibration
}

/// Leaves the registry alone when running on a separate data directory.
pub fn sync_autostart(settings: &Settings) {
    if cfg!(debug_assertions) || store::data_dir_override().is_some() {
        return;
    }
    if let Err(err) = autostart::sync(settings.start_on_boot) {
        log::warn!("cannot change launch on boot: {err:#}");
    }
}
