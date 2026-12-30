//! Runs the window as a child process, so that closing it gives back every
//! byte the UI and the GPU driver allocated.

use std::{
    collections::VecDeque,
    io::BufReader,
    process::{Child, Command, Stdio},
    sync::{Arc, Condvar, Mutex, PoisonError, mpsc::Sender},
    thread,
};

use anyhow::{Context, Result};
use windows::Win32::UI::WindowsAndMessaging::AllowSetForegroundWindow;

use crate::{
    engine::Event,
    ipc::{self, Level, ToUi},
};

pub const FLAG: &str = "--ui";

pub struct WindowProcess {
    pub id: u32,
    outbox: Arc<Outbox>,
}

#[derive(Default)]
struct Outbox {
    state: Mutex<OutboxState>,
    filled: Condvar,
}

#[derive(Default)]
struct OutboxState {
    messages: VecDeque<ToUi>,
    /// Only the newest levels matter, so a slow window never builds a backlog.
    levels: Option<Vec<Level>>,
    closed: bool,
}

impl WindowProcess {
    pub fn spawn(events: Sender<Event>) -> Result<Self> {
        let mut child = Command::new(std::env::current_exe()?)
            .arg(FLAG)
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .spawn()
            .context("start the window process")?;
        let id = child.id();
        let mut stdin = child.stdin.take().context("window stdin")?;
        let stdout = child.stdout.take().context("window stdout")?;

        let outbox = Arc::new(Outbox::default());
        let window = Self {
            id,
            outbox: Arc::clone(&outbox),
        };
        thread::Builder::new()
            .name("to-window".into())
            .stack_size(128 * 1024)
            .spawn(move || {
                while let Some(message) = outbox.next() {
                    if ipc::write(&mut stdin, &message).is_err() {
                        return;
                    }
                }
            })?;
        thread::Builder::new()
            .name("from-window".into())
            .stack_size(256 * 1024)
            .spawn(move || {
                for message in ipc::read(BufReader::new(stdout)) {
                    let _ = events.send(Event::Window(message));
                }
                reap(child);
                let _ = events.send(Event::WindowClosed(id));
            })?;
        Ok(window)
    }

    pub fn send(&self, message: ToUi) {
        self.outbox
            .update(|state| state.messages.push_back(message));
    }

    pub fn send_levels(&self, levels: Vec<Level>) {
        self.outbox.update(|state| state.levels = Some(levels));
    }

    pub fn focus(&self) {
        // The click that got us here was on this process; pass the right on.
        let _ = unsafe { AllowSetForegroundWindow(self.id) };
        self.send(ToUi::Focus);
    }
}

impl Drop for WindowProcess {
    /// Closes the pipe, which makes the window process exit.
    fn drop(&mut self) {
        self.outbox.update(|state| state.closed = true);
    }
}

impl Outbox {
    fn update(&self, change: impl FnOnce(&mut OutboxState)) {
        change(&mut self.state.lock().unwrap_or_else(PoisonError::into_inner));
        self.filled.notify_one();
    }

    fn next(&self) -> Option<ToUi> {
        let state = self.state.lock().unwrap_or_else(PoisonError::into_inner);
        let mut state = self
            .filled
            .wait_while(state, |state| {
                state.messages.is_empty() && state.levels.is_none() && !state.closed
            })
            .unwrap_or_else(PoisonError::into_inner);
        if state.closed {
            return None;
        }
        state
            .messages
            .pop_front()
            .or_else(|| state.levels.take().map(ToUi::Levels))
    }
}

fn reap(mut child: Child) {
    match child.wait() {
        Ok(status) if !status.success() => log::error!("the window process failed: {status}"),
        Ok(_) => {}
        Err(err) => log::error!("cannot wait for the window process: {err}"),
    }
}
