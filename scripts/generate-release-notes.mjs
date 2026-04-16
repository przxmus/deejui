import { execSync } from "node:child_process";

function git(command) {
  return execSync(`git ${command}`, { encoding: "utf8" }).trim();
}

function optionalGit(command) {
  try {
    return git(command);
  } catch {
    return "";
  }
}

const currentVersion = process.argv[2];
const previousTag = optionalGit("describe --tags --abbrev=0");
const range = previousTag ? `${previousTag}..HEAD` : "HEAD";
const raw = optionalGit(`log ${range} --pretty=format:%H%x1f%s%x1f%b%x1e`);
const commits = raw
  .split("\x1e")
  .map((entry) => entry.trim())
  .filter(Boolean)
  .map((entry) => {
    const [hash, subject, body = ""] = entry.split("\x1f");
    return { hash, subject, body: body.trim() };
  })
  .filter((commit) => !/^chore\(release\):/.test(commit.subject));

const lines = [
  `## Deej UI v${currentVersion}`,
  "",
  previousTag ? `Changes since \`${previousTag}\`.` : "Initial public release notes.",
  "",
  "## Changes",
  "",
];

if (commits.length === 0) {
  lines.push("- Maintenance release.");
} else {
  for (const commit of commits) {
    lines.push(`- ${commit.subject} (${commit.hash.slice(0, 7)})`);
    if (commit.body) {
      const bodyLine = commit.body
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)[0];
      if (bodyLine) {
        lines.push(`  ${bodyLine}`);
      }
    }
  }
}

lines.push("", "## Installer", "", "- Windows NSIS installer is attached to this draft release.");
lines.push("- `latest.json` is attached for the in-app updater.");

console.log(lines.join("\n"));
