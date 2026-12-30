//! Release notes from commit subjects, grouped by conventional commit type.

use std::process::Command;

use anyhow::{Result, ensure};

struct Commit {
    hash: String,
    subject: String,
}

pub fn since_last_tag(version: &str) -> Result<String> {
    let tag = git(&["describe", "--tags", "--abbrev=0"]).ok();
    let range = tag
        .as_ref()
        .map_or_else(|| "HEAD".to_owned(), |tag| format!("{tag}..HEAD"));
    let log = git(&["log", "--no-merges", "--pretty=format:%h%x1f%s", &range])?;
    let commits = log
        .lines()
        .filter_map(|line| line.split_once('\x1f'))
        .map(|(hash, subject)| Commit {
            hash: hash.to_owned(),
            subject: subject.to_owned(),
        })
        .collect::<Vec<_>>();
    Ok(format(version, tag.as_deref(), &commits))
}

fn git(args: &[&str]) -> Result<String> {
    let output = Command::new("git").args(args).output()?;
    ensure!(output.status.success(), "git {args:?} failed");
    Ok(String::from_utf8(output.stdout)?.trim().to_owned())
}

fn section(subject: &str) -> &'static str {
    let kind = subject.split([':', '(', '!']).next().unwrap_or_default();
    match kind {
        "feat" => "Features",
        "fix" => "Fixes",
        _ => "Others",
    }
}

fn format(version: &str, previous: Option<&str>, commits: &[Commit]) -> String {
    let since = previous.map_or_else(
        || "Initial public release.".to_owned(),
        |tag| format!("Changes since `{tag}`."),
    );
    let mut notes = format!("## Deej UI v{version}\n\n{since}\n");
    let commits = commits
        .iter()
        .filter(|commit| !commit.subject.starts_with("chore(release)"));
    let commits = commits.collect::<Vec<_>>();
    if commits.is_empty() {
        notes.push_str("\n- Maintenance release.\n");
    }
    for title in ["Features", "Fixes", "Others"] {
        let mut lines = commits
            .iter()
            .filter(|commit| section(&commit.subject) == title)
            .map(|commit| format!("- {} ({})\n", commit.subject, commit.hash))
            .peekable();
        if lines.peek().is_some() {
            notes.push_str(&format!("\n### {title}\n\n"));
            notes.extend(lines);
        }
    }
    notes
}

#[cfg(test)]
mod tests {
    use super::*;

    fn commit(subject: &str) -> Commit {
        Commit {
            hash: "abc1234".into(),
            subject: subject.into(),
        }
    }

    #[test]
    fn groups_commits_and_hides_release_commits() {
        let commits = [
            commit("docs: readme"),
            commit("fix(link): reconnect"),
            commit("chore(release): v1.0.0"),
            commit("feat!: new window"),
        ];
        assert_eq!(
            format("2.0.0", Some("v1.0.0"), &commits),
            "## Deej UI v2.0.0\n\nChanges since `v1.0.0`.\n\
             \n### Features\n\n- feat!: new window (abc1234)\n\
             \n### Fixes\n\n- fix(link): reconnect (abc1234)\n\
             \n### Others\n\n- docs: readme (abc1234)\n"
        );
    }

    #[test]
    fn empty_releases_say_so() {
        assert!(format("1.0.1", None, &[]).contains("- Maintenance release."));
    }
}
