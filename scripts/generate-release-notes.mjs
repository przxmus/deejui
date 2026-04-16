import { execSync } from "node:child_process";
import { formatReleaseNotes } from "./release-notes.mjs";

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

console.log(formatReleaseNotes(currentVersion, previousTag, commits));
