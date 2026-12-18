import type { ToolUpdate } from "@/bindings";
import { executeAction } from "@/platform/actions";
import { notifications } from "@/workbench/contributions";
import { describeUpdates, downloadToolUpdate, installTool, SETTINGS_PAGE_ID, toolByName, useTools } from "./store";

const installAll = (updates: readonly ToolUpdate[]) => {
  for (const u of updates) void installTool(u.name);
};

function notifyAvailable(available: readonly ToolUpdate[]) {
  notifications().notify({
    group: "tools",
    level: "info",
    title: "Language server updates are available",
    body: describeUpdates(available, "available"),
    key: "tools-updates-available",
    actions: [
      { label: "Update", run: () => installAll(available) },
      { label: "Language Servers…", run: () => void executeAction("file.settings", SETTINGS_PAGE_ID) },
    ],
  });
}

async function downloadAndOffer(updates: readonly ToolUpdate[]): Promise<ToolUpdate[]> {
  const downloaded: ToolUpdate[] = [];
  for (const u of updates) {
    // oxlint-disable-next-line no-await-in-loop -- downloads take turns in the download queue anyway
    const done = await downloadToolUpdate(u.name);
    if (done) downloaded.push(done);
  }
  if (downloaded.length) {
    const list = describeUpdates(downloaded, "available");
    notifications().notify({
      group: "tools",
      level: "info",
      title: "Language server updates are ready to install",
      body: list,
      key: "tools-updates-downloaded",
      actions: [{ label: "Install All", run: () => installAll(downloaded) }],
    });
  }
  const available = updates.filter((u) => !downloaded.some((d) => d.name === u.name));
  if (available.length) notifyAvailable(available);
  return downloaded;
}

/** 仅在用户点击下载后获取安装包，安装需另行确认。 */
export function downloadAllToolUpdates(): Promise<ToolUpdate[]> {
  const updates = Object.values(useTools.getState().updates).filter((u) => toolByName(u.name)?.installMethod !== "npm");
  return downloadAndOffer(updates);
}
