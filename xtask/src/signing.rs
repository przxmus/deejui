//! Builds the installer and the signed update feed.
//!
//! The feed keeps the format of the Tauri updater, and the installer keeps its
//! command line, so Deej UI 1.x installations can update to this version.

use std::{
    env, fs,
    io::Cursor,
    path::PathBuf,
    process::Command,
    time::{SystemTime, UNIX_EPOCH},
};

use anyhow::{Context, Result, bail, ensure};
use base64::{Engine as _, engine::general_purpose::STANDARD as BASE64};
use minisign::{SecretKey, SecretKeyBox};
use serde_json::json;

use crate::version;

const DOWNLOADS: &str = "https://github.com/przxmus/deejui/releases/download";
const KEY_ENV: &str = "TAURI_SIGNING_PRIVATE_KEY";
const PASSWORD_ENV: &str = "TAURI_SIGNING_PRIVATE_KEY_PASSWORD";

fn installer_path(version: &str) -> PathBuf {
    PathBuf::from(format!("target/installer/Deej.UI_{version}_x64-setup.exe"))
}

pub fn build_installer() -> Result<PathBuf> {
    run(Command::new("cargo").args(["build", "--release", "--locked", "--package", "deejui"]))?;
    let version = version::current()?;
    let installer = installer_path(&version);
    fs::create_dir_all("target/installer")?;
    run(Command::new(find_makensis()).args([
        "/V2",
        "/INPUTCHARSET",
        "UTF8",
        &format!("/DVERSION={version}"),
        &format!(
            "/DNUMERIC_VERSION={}.0",
            version.split('-').next().unwrap_or_default()
        ),
        &format!(
            "/DOUTPUT={}",
            env::current_dir()?.join(&installer).display()
        ),
        "installer/deejui.nsi",
    ]))?;
    Ok(installer)
}

fn find_makensis() -> PathBuf {
    env::var_os("MAKENSIS")
        .map(PathBuf::from)
        .unwrap_or_else(|| {
            let installed = PathBuf::from(r"C:\Program Files (x86)\NSIS\makensis.exe");
            if installed.exists() {
                installed
            } else {
                "makensis".into()
            }
        })
}

fn run(command: &mut Command) -> Result<()> {
    let status = command
        .status()
        .with_context(|| format!("run {command:?}"))?;
    ensure!(status.success(), "{command:?} failed: {status}");
    Ok(())
}

pub fn write_feed(notes: &str) -> Result<PathBuf> {
    let version = version::current()?;
    let installer = installer_path(&version);
    let name = installer
        .file_name()
        .context("installer name")?
        .to_string_lossy()
        .into_owned();
    let data = fs::read(&installer).with_context(|| format!("read {}", installer.display()))?;
    let key = read_key(
        &env::var(KEY_ENV).with_context(|| format!("{KEY_ENV} is not set"))?,
        env::var(PASSWORD_ENV).unwrap_or_default(),
    )?;

    let asset = json!({
        "signature": sign(&key, &data, &name)?,
        "url": format!("{DOWNLOADS}/v{version}/{name}"),
    });
    let feed = json!({
        "version": version,
        "notes": fs::read_to_string(notes)?.trim_start_matches('\u{feff}').trim(),
        "pub_date": rfc3339(SystemTime::now().duration_since(UNIX_EPOCH)?.as_secs()),
        "platforms": { "windows-x86_64": asset, "windows-x86_64-nsis": asset },
    });
    let path = installer.with_file_name("latest.json");
    fs::write(&path, serde_json::to_string_pretty(&feed)?)?;
    Ok(path)
}

/// Accepts the key file as `tauri signer` prints it (base64) or as plain text,
/// including text whose line break was lost when it was pasted into a secret.
fn read_key(raw: &str, password: String) -> Result<SecretKey> {
    let raw = raw.trim().replace("\\n", "\n");
    let text = match BASE64.decode(&raw) {
        Ok(decoded) => String::from_utf8(decoded)?,
        Err(_) => raw,
    };
    let Some((comment, key)) = text.trim().rsplit_once(char::is_whitespace) else {
        bail!("{KEY_ENV} is not a minisign secret key");
    };
    let key = SecretKeyBox::from_string(&format!("{}\n{key}\n", comment.trim()))?;
    if password.is_empty()
        && let Ok(key) = key.clone().into_unencrypted_secret_key()
    {
        return Ok(key);
    }
    key.into_secret_key(Some(password))
        .context("cannot unlock the signing key; check its password")
}

fn sign(key: &SecretKey, data: &[u8], name: &str) -> Result<String> {
    let trusted_comment = format!("file:{name}");
    let signature = minisign::sign(None, key, Cursor::new(data), Some(&trusted_comment), None)?;
    Ok(BASE64.encode(signature.to_string()))
}

fn rfc3339(seconds: u64) -> String {
    // Howard Hinnant's `civil_from_days`, for dates after 1970.
    let days = seconds / 86_400 + 719_468;
    let (era, day_of_era) = (days / 146_097, days % 146_097);
    let year_of_era =
        (day_of_era - day_of_era / 1_460 + day_of_era / 36_524 - day_of_era / 146_096) / 365;
    let day_of_year = day_of_era - (365 * year_of_era + year_of_era / 4 - year_of_era / 100);
    let shifted_month = (5 * day_of_year + 2) / 153;
    let day = day_of_year - (153 * shifted_month + 2) / 5 + 1;
    let month = if shifted_month < 10 {
        shifted_month + 3
    } else {
        shifted_month - 9
    };
    let year = year_of_era + era * 400 + u64::from(month <= 2);
    let (hour, minute, second) = (seconds / 3_600 % 24, seconds / 60 % 60, seconds % 60);
    format!("{year:04}-{month:02}-{day:02}T{hour:02}:{minute:02}:{second:02}Z")
}

#[cfg(test)]
mod tests {
    use minisign::{KeyAlgorithm, KeyPair};

    use super::*;

    #[test]
    fn reads_every_form_of_the_key_and_signs() {
        let password = "secret".to_owned();
        let pair =
            KeyPair::generate_encrypted_keypair(KeyAlgorithm::Ed25519, Some(password.clone()))
                .unwrap();
        let text = pair.sk.to_box(None).unwrap().to_string();
        let one_line = text.trim().replace('\n', " ");
        let escaped = text.trim().replace('\n', "\\n");

        for form in [text.clone(), BASE64.encode(&text), one_line, escaped] {
            let key = read_key(&form, password.clone()).unwrap();
            let signature = BASE64
                .decode(sign(&key, b"data", "setup.exe").unwrap())
                .unwrap();
            let signature = String::from_utf8(signature).unwrap();
            // Checked with the library the app uses. Deej UI 1.x only knows
            // Ed25519 over a hash, which it recognizes by this prefix.
            assert!(signature.lines().nth(1).unwrap().starts_with("RU"));
            let signature = minisign_verify::Signature::decode(&signature).unwrap();
            minisign_verify::PublicKey::from_base64(&pair.pk.to_base64())
                .unwrap()
                .verify(b"data", &signature, false)
                .unwrap();
        }
        assert!(read_key(&text, "wrong".into()).is_err());
    }

    #[test]
    fn formats_dates() {
        assert_eq!(rfc3339(1_798_588_799), "2026-12-29T23:59:59Z");
    }
}
