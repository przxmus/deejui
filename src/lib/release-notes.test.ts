import { describe, expect, it } from "vitest";

import {
  formatReleaseNotes,
  groupReleaseNoteSections,
} from "../../scripts/release-notes.mjs";

describe("release notes helpers", () => {
  it("groups commits as features, fixes, then others", () => {
    const sections = groupReleaseNoteSections([
      { hash: "1111111", subject: "docs(readme): update screenshots", body: "" },
      { hash: "2222222", subject: "fix(audio): avoid tasklist window", body: "" },
      { hash: "3333333", subject: "feat(ui): add brightness slider", body: "" },
    ]);

    expect(sections.map((section) => section.title)).toEqual([
      "Features",
      "Fixes",
      "Others",
    ]);
    expect(sections[0]?.commits[0]?.subject).toBe("feat(ui): add brightness slider");
    expect(sections[1]?.commits[0]?.subject).toBe("fix(audio): avoid tasklist window");
    expect(sections[2]?.commits[0]?.subject).toBe("docs(readme): update screenshots");
  });

  it("formats release notes in the expected section order", () => {
    const notes = formatReleaseNotes("1.2.3", "v1.2.2", [
      {
        hash: "3333333",
        subject: "feat(ui): add brightness slider",
        body: "Makes the control available for monitor targets.",
      },
      {
        hash: "2222222",
        subject: "fix(audio): avoid tasklist window",
        body: "",
      },
      {
        hash: "1111111",
        subject: "docs(readme): update screenshots",
        body: "",
      },
    ]);

    expect(notes).toContain("### Features");
    expect(notes).toContain("### Fixes");
    expect(notes).toContain("### Others");
    expect(notes.indexOf("### Features")).toBeLessThan(notes.indexOf("### Fixes"));
    expect(notes.indexOf("### Fixes")).toBeLessThan(notes.indexOf("### Others"));
    expect(notes).toContain("- feat(ui): add brightness slider (3333333)");
    expect(notes).toContain("  Makes the control available for monitor targets.");
  });
});
