const SECTION_ORDER = [
  { key: "features", title: "Features", match: /^feat(\([^)]+\))?:/ },
  { key: "fixes", title: "Fixes", match: /^fix(\([^)]+\))?:/ },
  { key: "others", title: "Others", match: /.*/ },
];

export function groupReleaseNoteSections(commits) {
  const sections = new Map([
    ["features", []],
    ["fixes", []],
    ["others", []],
  ]);

  for (const commit of commits) {
    const section = SECTION_ORDER.find((candidate) =>
      candidate.match.test(commit.subject),
    );
    sections.get(section?.key ?? "others")?.push(commit);
  }

  return SECTION_ORDER.map(({ key, title }) => ({
    key,
    title,
    commits: sections.get(key) ?? [],
  })).filter((section) => section.commits.length > 0);
}

function formatCommit(commit) {
  const lines = [`- ${commit.subject} (${commit.hash.slice(0, 7)})`];

  if (commit.body) {
    const bodyLine = commit.body
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)[0];
    if (bodyLine) {
      lines.push(`  ${bodyLine}`);
    }
  }

  return lines;
}

export function formatReleaseNotes(currentVersion, previousTag, commits) {
  const sections = groupReleaseNoteSections(commits);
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
    return lines.join("\n");
  }

  for (const section of sections) {
    lines.push(`### ${section.title}`);
    lines.push("");

    for (const commit of section.commits) {
      lines.push(...formatCommit(commit));
    }

    lines.push("");
  }

  return lines.slice(0, -1).join("\n");
}
