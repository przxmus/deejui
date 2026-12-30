//! Release tooling, run with `cargo xtask <command>`.

mod notes;
mod signing;
mod version;

use anyhow::{Result, bail};

const USAGE: &str = "\
Usage: cargo xtask <command>

  bump <patch|minor|major|X.Y.Z>   set the next version and print it
  notes <version>                  print release notes since the last tag
  installer                        build target/installer/Deej.UI_<version>_x64-setup.exe
  feed <notes-file>                sign the installer and write latest.json next to it";

fn main() -> Result<()> {
    let args = std::env::args().skip(1).collect::<Vec<_>>();
    match args.iter().map(String::as_str).collect::<Vec<_>>()[..] {
        ["bump", bump] => println!("{}", version::bump(bump)?),
        ["notes", version] => println!("{}", notes::since_last_tag(version)?),
        ["installer"] => println!("{}", signing::build_installer()?.display()),
        ["feed", notes] => println!("{}", signing::write_feed(notes)?.display()),
        _ => bail!(USAGE),
    }
    Ok(())
}
