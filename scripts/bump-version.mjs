import { readFileSync, writeFileSync } from "node:fs";

const bump = process.argv[2];
const customVersion = process.argv[3];

if (!["major", "minor", "patch", "custom"].includes(bump)) {
  throw new Error("Usage: node scripts/bump-version.mjs <major|minor|patch|custom> [customVersion]");
}

function parseVersion(version) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/.exec(version);
  if (!match) {
    throw new Error(`Invalid SemVer version: ${version}`);
  }
  return match.slice(1).map(Number);
}

function nextVersion(current) {
  if (bump === "custom") {
    if (!customVersion || !/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(customVersion)) {
      throw new Error("customVersion must be a valid SemVer value without a leading v");
    }
    return customVersion;
  }

  const [major, minor, patch] = parseVersion(current);
  if (bump === "major") return `${major + 1}.0.0`;
  if (bump === "minor") return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

function updateJson(path, updater) {
  const data = JSON.parse(readFileSync(path, "utf8"));
  updater(data);
  writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
}

function updateTomlVersion(path, version) {
  const current = readFileSync(path, "utf8");
  const next = current.replace(/^version = ".*"$/m, `version = "${version}"`);
  if (next === current) {
    throw new Error(`Could not update version in ${path}`);
  }
  writeFileSync(path, next);
}

const packageJson = JSON.parse(readFileSync("package.json", "utf8"));
const version = nextVersion(packageJson.version);

updateJson("package.json", (data) => {
  data.version = version;
});

updateJson("package-lock.json", (data) => {
  data.version = version;
  if (data.packages?.[""]) {
    data.packages[""].version = version;
  }
});

updateJson("src-tauri/tauri.conf.json", (data) => {
  data.version = version;
});

updateTomlVersion("src-tauri/Cargo.toml", version);

console.log(version);
