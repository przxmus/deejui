//! Finds, downloads and verifies new releases.
//!
//! Reads the same signed `latest.json` that Deej UI 1.x releases published, so
//! old and new versions share one update channel.

use std::{
    fs::{self, File},
    io::{Read as _, Write as _},
    path::PathBuf,
    sync::{
        Arc,
        atomic::{AtomicU8, Ordering},
    },
    time::Duration,
};

use anyhow::{Context as _, Result, bail, ensure};
use base64::{Engine as _, engine::general_purpose::STANDARD as BASE64};
use gpui::{Context, IntoElement, Task, div, prelude::*};
use serde::Deserialize;
use ureq::tls::{TlsConfig, TlsProvider};

use super::{
    theme,
    widgets::{Tone, button, progress},
};
use crate::{i18n::m, ipc::ToHost};

const RELEASES: &str = "https://github.com/przxmus/deejui/releases/";
const FEED: &str = "latest/download/latest.json";
const PLATFORM: &str = "windows-x86_64";
const PUBLIC_KEY: &str = "RWTNqehZ0f0w1V0zl+SsPwnruBYtBc3ZVMtRJs97yqwRIpAoj3tS9XWz";
const CHECK_INTERVAL: Duration = Duration::from_secs(6 * 60 * 60);
const MAX_INSTALLER_SIZE: u64 = 200 * 1024 * 1024;

#[derive(Deserialize)]
struct Feed {
    version: String,
    platforms: std::collections::HashMap<String, Asset>,
}

#[derive(Debug, Clone, Deserialize)]
struct Asset {
    signature: String,
    url: String,
}

#[derive(Debug, Clone)]
struct Release {
    version: String,
    asset: Asset,
}

pub struct Updater {
    release: Option<Release>,
    /// Percent downloaded, while an update is being installed.
    progress: Option<Arc<AtomicU8>>,
    error: Option<String>,
    _check: Task<()>,
}

impl Updater {
    pub fn new(cx: &mut Context<Self>) -> Self {
        let check = cx.spawn(async move |this, cx| {
            loop {
                match cx
                    .background_spawn(async { find_update(env!("CARGO_PKG_VERSION")) })
                    .await
                {
                    Ok(release) => {
                        let update = this.update(cx, |this, cx| {
                            if this.progress.is_none() {
                                this.release = release;
                                cx.notify();
                            }
                        });
                        if update.is_err() {
                            return;
                        }
                    }
                    // Being offline is not worth bothering anyone about.
                    Err(err) => log::info!("cannot check for updates: {err:#}"),
                }
                cx.background_executor().timer(CHECK_INTERVAL).await;
            }
        });
        Self {
            release: None,
            progress: None,
            error: None,
            _check: check,
        }
    }

    fn install(&mut self, cx: &mut Context<Self>) {
        let Some(release) = self.release.clone() else {
            return;
        };
        let progress = Arc::new(AtomicU8::new(0));
        self.progress = Some(Arc::clone(&progress));
        self.error = None;
        cx.notify();

        let download = cx.background_spawn(async move { download(&release, &progress) });
        cx.spawn(async move |this, cx| {
            let result = download.await;
            let _ = this.update(cx, |this, cx| {
                match result {
                    Ok(installer) => {
                        let mut out = std::io::stdout().lock();
                        let _ = crate::ipc::write(&mut out, &ToHost::Update(installer));
                    }
                    Err(err) => {
                        log::error!("update failed: {err:#}");
                        this.progress = None;
                        this.error = Some(m::update_failed(err));
                    }
                }
                cx.notify();
            });
        })
        .detach();

        cx.spawn(async move |this, cx| {
            loop {
                cx.background_executor()
                    .timer(Duration::from_millis(200))
                    .await;
                let running = this.update(cx, |this, cx| {
                    cx.notify();
                    this.progress.is_some()
                });
                if !running.unwrap_or(false) {
                    return;
                }
            }
        })
        .detach();
    }

    pub fn render_panel(&mut self, cx: &mut Context<Self>) -> Option<impl IntoElement + use<>> {
        let release = self.release.as_ref()?;
        let percent = self
            .progress
            .as_ref()
            .map(|progress| progress.load(Ordering::Relaxed));
        let status = match percent {
            None => m::update_version(&release.version),
            Some(100) => m::update_installing().to_owned(),
            Some(percent) => m::update_downloading(percent),
        };
        let idle = percent.is_none();
        let label = if idle {
            m::update_install()
        } else {
            m::update_updating()
        };
        Some(
            div()
                .flex()
                .flex_col()
                .gap_2()
                .p_3()
                .rounded_xl()
                .border_1()
                .border_color(theme::border_strong())
                .bg(theme::surface())
                .text_xs()
                .child(div().text_color(theme::good()).child(m::update_available()))
                .child(div().text_color(theme::text_muted()).child(status))
                .children(percent.map(|percent| progress(f32::from(percent) / 100., theme::good())))
                .children(
                    self.error
                        .clone()
                        .map(|error| div().text_color(theme::bad()).child(error)),
                )
                .child(
                    button("update", Tone::Primary, idle, label).when(idle, |button| {
                        button.on_click(cx.listener(|this, _, _, cx| this.install(cx)))
                    }),
                ),
        )
    }
}

fn agent() -> ureq::Agent {
    let tls = TlsConfig::builder()
        .provider(TlsProvider::NativeTls)
        .build();
    ureq::Agent::config_builder()
        .tls_config(tls)
        .https_only(true)
        .user_agent("deejui-updater")
        .timeout_connect(Some(Duration::from_secs(15)))
        .timeout_recv_response(Some(Duration::from_secs(30)))
        .build()
        .into()
}

fn find_update(current: &str) -> Result<Option<Release>> {
    let mut response = agent().get(format!("{RELEASES}{FEED}")).call()?;
    let feed: Feed = serde_json::from_str(&response.body_mut().read_to_string()?)?;
    parse_feed(feed, current)
}

fn parse_feed(mut feed: Feed, current: &str) -> Result<Option<Release>> {
    if version_key(&feed.version)? <= version_key(current)? {
        return Ok(None);
    }
    let asset = feed
        .platforms
        .remove(PLATFORM)
        .context("no build for this platform")?;
    ensure!(
        asset.url.starts_with(RELEASES),
        "unexpected download address {}",
        asset.url
    );
    Ok(Some(Release {
        version: feed.version,
        asset,
    }))
}

/// Orders versions; a pre-release comes before the release itself.
fn version_key(version: &str) -> Result<([u64; 3], bool)> {
    let version = version
        .trim_start_matches('v')
        .split('+')
        .next()
        .unwrap_or_default();
    let (numbers, pre_release) = version.split_once('-').unwrap_or((version, ""));
    let parts = numbers
        .split('.')
        .map(str::parse)
        .collect::<Result<Vec<u64>, _>>()?;
    let Ok(parts) = <[u64; 3]>::try_from(parts) else {
        bail!("odd version {version}")
    };
    Ok((parts, pre_release.is_empty()))
}

/// Downloads the installer and returns its path once the signature checks out.
fn download(release: &Release, progress: &AtomicU8) -> Result<PathBuf> {
    let mut response = agent().get(&release.asset.url).call()?;
    let size = response.body().content_length();
    let mut body = response
        .body_mut()
        .with_config()
        .limit(MAX_INSTALLER_SIZE)
        .reader();

    let mut data = Vec::new();
    let mut chunk = vec![0; 64 * 1024];
    loop {
        let len = body.read(&mut chunk)?;
        if len == 0 {
            break;
        }
        data.extend_from_slice(&chunk[..len]);
        if let Some(size) = size.filter(|size| *size > 0) {
            let percent = (data.len() as u64 * 100 / size).min(99);
            progress.store(percent as u8, Ordering::Relaxed);
        }
    }
    verify(&data, &release.asset.signature, PUBLIC_KEY)?;

    let dir = std::env::temp_dir().join(format!("deejui-update-{}", std::process::id()));
    fs::create_dir_all(&dir)?;
    let path = dir.join(format!("DeejUI_{}_setup.exe", release.version));
    let mut file = File::create(&path)?;
    file.write_all(&data)?;
    file.sync_all()?;
    progress.store(100, Ordering::Relaxed);
    Ok(path)
}

/// `signature` is a minisign signature file, wrapped in base64.
fn verify(data: &[u8], signature: &str, public_key: &str) -> Result<()> {
    let signature = String::from_utf8(BASE64.decode(signature.trim())?)?;
    let signature = minisign_verify::Signature::decode(&signature)?;
    minisign_verify::PublicKey::from_base64(public_key)?
        .verify(data, &signature, false)
        .context("the download is not signed by the developer")
}

#[cfg(test)]
mod tests {
    use super::*;

    fn feed(version: &str, url: &str) -> Feed {
        serde_json::from_value(serde_json::json!({
            "version": version,
            "notes": "",
            "platforms": { PLATFORM: { "signature": "", "url": url } },
        }))
        .unwrap()
    }

    const URL: &str = "https://github.com/przxmus/deejui/releases/download/v2.0.0/setup.exe";

    #[test]
    fn offers_only_newer_versions() {
        let newer = |version| parse_feed(feed(version, URL), "1.10.0").unwrap().is_some();
        assert!(newer("2.0.0"));
        assert!(newer("1.10.1"));
        assert!(!newer("1.10.0"));
        assert!(!newer("1.9.9"));
        assert!(!newer("1.10.0-beta.1"));
    }

    #[test]
    fn refuses_downloads_from_elsewhere() {
        assert!(parse_feed(feed("2.0.0", "https://example.com/setup.exe"), "1.0.0").is_err());
    }

    #[test]
    fn unsigned_data_is_rejected() {
        // The real signature of the 1.1.1 installer, on other data.
        let signature = "dW50cnVzdGVkIGNvbW1lbnQ6IHNpZ25hdHVyZSBmcm9tIHRhdXJpIHNlY3JldCBrZXkKUlVUTnFlaFowZjB3MVRHaW9NRnJvMzFxZnh4aG05cW05YWl4MGZmRTU4NDAzNURKN1Q5ZWQ3bnVYd1YvdGJBRHVLMUkwWHhPaVVha1hBWmNUQnlPVGxFSlE3c1dQUWN1ZVFFPQp0cnVzdGVkIGNvbW1lbnQ6IHRpbWVzdGFtcDoxNzc2MzU2NTY0CWZpbGU6RGVlaiBVSV8xLjEuMV94NjQtc2V0dXAuZXhlCmJQdjhNOFBGQWJ6bUdZUGQyTTRUYVdoSnA2WWlvZCs3NnZuOHAyKzlpQ3ozcTNoRndjcUMwcEJsN0FZSzZHTnY2WkpabVJNeG9iV2lsR2l1NzZPSEJBPT0K";
        assert!(verify(b"not the installer", signature, PUBLIC_KEY).is_err());
    }

    /// The whole path, against the latest real release.
    #[test]
    #[ignore = "downloads a release from GitHub"]
    fn downloads_and_verifies_the_latest_release() {
        let release = find_update("0.0.1").unwrap().expect("a published release");
        let installer = download(&release, &AtomicU8::new(0)).unwrap();
        assert!(fs::metadata(&installer).unwrap().len() > 1_000_000);
        fs::remove_dir_all(installer.parent().unwrap()).unwrap();
    }
}
