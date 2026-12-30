//! Messages between the background process and the window process.
//!
//! The window is a child process, so its stdin and stdout are the channel.
//! Each message is one line of JSON.

use std::{
    io::{self, BufRead, Write},
    path::PathBuf,
};

use serde::{Deserialize, Serialize, de::DeserializeOwned};

use crate::{domain::settings::Settings, link::LinkState};

#[derive(Debug, Clone, Copy, Default, PartialEq, Serialize, Deserialize)]
pub struct Level {
    pub level: f32,
    pub muted: bool,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub enum ToUi {
    /// Always the first message.
    Settings(Box<Settings>),
    Link(LinkState),
    Levels(Vec<Level>),
    /// Uncalibrated readings of every frame, while [`ToHost::Sample`] is on.
    Samples(Vec<Option<f32>>),
    /// Bring the window to the front.
    Focus,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub enum ToHost {
    Save(Box<Settings>),
    Connect,
    Disconnect,
    Sample(bool),
    /// Run this verified installer and quit.
    Update(PathBuf),
}

pub fn write<T: Serialize>(out: &mut impl Write, message: &T) -> io::Result<()> {
    let mut line = serde_json::to_vec(message)?;
    line.push(b'\n');
    out.write_all(&line)?;
    out.flush()
}

/// Yields messages until the other side goes away.
pub fn read<T: DeserializeOwned>(input: impl BufRead) -> impl Iterator<Item = T> {
    input.lines().map_while(Result::ok).filter_map(|line| {
        serde_json::from_str(&line)
            .map_err(|err| log::error!("bad message: {err}"))
            .ok()
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn messages_survive_the_pipe() {
        let sent = [
            ToUi::Settings(Box::default()),
            ToUi::Link(LinkState::Live),
            ToUi::Levels(vec![Level {
                level: 0.5,
                muted: true,
            }]),
            ToUi::Samples(vec![Some(0.25), None]),
        ];
        let mut pipe = Vec::new();
        for message in &sent {
            write(&mut pipe, message).unwrap();
        }
        assert_eq!(read::<ToUi>(pipe.as_slice()).collect::<Vec<_>>(), sent);
    }
}
