declare module "*.mjs" {
  export type ReleaseNoteCommit = {
    hash: string;
    subject: string;
    body: string;
  };

  export type ReleaseNoteSection = {
    key: "features" | "fixes" | "others";
    title: string;
    commits: ReleaseNoteCommit[];
  };

  export function groupReleaseNoteSections(
    commits: ReleaseNoteCommit[],
  ): ReleaseNoteSection[];

  export function formatReleaseNotes(
    currentVersion: string,
    previousTag: string,
    commits: ReleaseNoteCommit[],
  ): string;
}
