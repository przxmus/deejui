//! The version in the root `Cargo.toml`, the only place it is stored.

use std::fs;

use anyhow::{Context, Result, bail};

const MANIFEST: &str = "Cargo.toml";

pub fn current() -> Result<String> {
    read(&fs::read_to_string(MANIFEST)?).map(str::to_owned)
}

/// Writes the next version to the manifest and the lockfile.
pub fn bump(bump: &str) -> Result<String> {
    let manifest = fs::read_to_string(MANIFEST)?;
    let old = read(&manifest)?;
    let new = next(old, bump)?;
    let line = |version: &str| format!("\nversion = \"{version}\"\n");
    let normalized = manifest.replace("\r\n", "\n");
    fs::write(MANIFEST, normalized.replacen(&line(old), &line(&new), 1))?;

    let status = std::process::Command::new("cargo")
        .args(["update", "--quiet", "--package", "deejui"])
        .status()?;
    if !status.success() {
        bail!("cannot update Cargo.lock");
    }
    Ok(new)
}

fn read(manifest: &str) -> Result<&str> {
    manifest
        .lines()
        .find_map(|line| line.strip_prefix("version = \"")?.strip_suffix('"'))
        .context("no version in Cargo.toml")
}

fn next(current: &str, bump: &str) -> Result<String> {
    let [major, minor, patch] = parse(current)?;
    Ok(match bump {
        "major" => format!("{}.0.0", major + 1),
        "minor" => format!("{major}.{}.0", minor + 1),
        "patch" => format!("{major}.{minor}.{}", patch + 1),
        custom => {
            parse(custom)?;
            custom.to_owned()
        }
    })
}

fn parse(version: &str) -> Result<[u64; 3]> {
    let numbers = version.split('-').next().unwrap_or_default();
    let parts = numbers
        .split('.')
        .map(str::parse)
        .collect::<Result<Vec<u64>, _>>();
    match parts
        .ok()
        .and_then(|parts| <[u64; 3]>::try_from(parts).ok())
    {
        Some(parts) => Ok(parts),
        None => bail!("`{version}` is not a version like 1.2.3"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn computes_the_next_version() {
        assert_eq!(next("1.2.3", "patch").unwrap(), "1.2.4");
        assert_eq!(next("1.2.3", "minor").unwrap(), "1.3.0");
        assert_eq!(next("1.2.3", "major").unwrap(), "2.0.0");
        assert_eq!(next("1.2.3", "2.0.0-beta.1").unwrap(), "2.0.0-beta.1");
        assert!(next("1.2.3", "v2").is_err());
    }

    #[test]
    fn reads_the_package_version() {
        assert_eq!(
            read("[package]\nname = \"a\"\nversion = \"1.0.0\"\n").unwrap(),
            "1.0.0"
        );
    }
}
