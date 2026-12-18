import { lazyPage } from "./lazyPage";
import type { PageSpec, SectionSpec } from "./spec";

const UpdateVersionRow = lazyPage("general.updates", () => import("./UpdatesBody").then((m) => m.UpdateVersionRow));
const UpdateCheckRow = lazyPage("general.updates", () => import("./UpdatesBody").then((m) => m.UpdateCheckRow));

/** OpenIDEA's own updates; only in builds with an update endpoint. */
const IDE_UPDATES: SectionSpec = {
  options: [
    {
      kind: "custom",
      label: "Current version",
      component: UpdateVersionRow,
    },
    {
      kind: "select",
      key: "general.updateChannel",
      label: "Update channel",
      hint: "Nightly builds are less tested and come from GitHub only. Switching back to Stable keeps the nightly until the next stable release. Settings are shared, and an older stable may not read ones a nightly changed.",
      options: [
        { value: "stable", label: "Stable" },
        { value: "nightly", label: "Nightly" },
      ],
    },
    {
      kind: "select",
      key: "general.updateSource",
      label: "Update source",
      hint: "Where updates are downloaded from. If it can't be reached, the other source is tried.",
      options: [
        { value: "auto", label: "Automatic" },
        { value: "github", label: "GitHub" },
        { value: "cnb", label: "CNB (China mirror)" },
      ],
    },
    {
      kind: "custom",
      label: "Last checked",
      keywords: ["Check Now"],
      component: UpdateCheckRow,
    },
    {
      kind: "toggle",
      key: "general.showWhatsNewAfterUpdate",
      label: "Show What's New after an update",
      hint: "Opens a page with the release notes when a new version starts. Help › What's New opens it any time.",
    },
  ],
};

const IDE_KEYWORDS = ["upgrade", "version", "GitHub", "CNB", "channel", "nightly", "stable"];
export function updatesPage(ide: boolean): PageSpec {
  return {
    id: "general.updates",
    title: "Updates",
    order: 3,
    keywords: ide ? IDE_KEYWORDS : ["version"],
    sections: ide ? [IDE_UPDATES] : [{ options: IDE_UPDATES.options.slice(0, 1) }],
  };
}

export const UPDATES_PAGE: PageSpec = updatesPage(true);
