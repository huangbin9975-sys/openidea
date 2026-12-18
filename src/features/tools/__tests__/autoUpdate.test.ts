import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useProject } from "@/platform/project";
import { provideNotificationService, type NotificationService } from "@/workbench/contributions";
import { MemoryToolsBackend, sampleTools, setToolsBackend } from "../backend";
import { downloadAllToolUpdates } from "../autoUpdate";
import { refreshTools, useTools } from "../store";

type Note = Parameters<NotificationService["notify"]>[0];
let notes: Note[];
let backend: MemoryToolsBackend;
const update = { name: "rust-analyzer", current: "1.85.0", latest: "1.86.0" };

function settings(toolDownloads: { autoCheckUpdates?: boolean; autoDownloadUpdates?: boolean }) {
  useProject.setState({ settings: { toolDownloads } as never });
}

beforeEach(() => {
  notes = [];
  provideNotificationService({ notify: (n) => void notes.push(n) });
  backend = new MemoryToolsBackend(sampleTools(), 1);
  backend.available = [update];
  setToolsBackend(backend);
  useTools.setState({ tools: [], loaded: false, updates: {}, checkingUpdates: false, updatesChecked: false });
  settings({});
});

afterEach(() => {
  setToolsBackend(null);
  useProject.setState({ settings: null as never });
  localStorage.clear();
  vi.useRealTimers();
});

describe("language server updates (System Settings › Updates)", () => {
  it("leaves npm packages out of manual release downloads", async () => {
    const npm = { name: "vtsls", current: "0.2.0", latest: "0.3.0" };
    backend.available = [npm];
    await refreshTools();
    useTools.setState({ updates: { [npm.name]: npm } });
    const download = vi.spyOn(backend, "downloadUpdate");
    expect(await downloadAllToolUpdates()).toEqual([]);
    expect(download).not.toHaveBeenCalled();
    expect(useTools.getState().updates[npm.name]).toEqual(npm);
    expect(notes).toEqual([]);
  });

  it("downloads release updates from Language Servers, then offers to install them all", async () => {
    const gopls = { name: "gopls", current: "0.16.0", latest: "0.17.0" };
    backend.tools = backend.tools.map((t) =>
      t.name === "gopls" ? { ...t, status: "installed", version: "0.16.0" } : t,
    );
    backend.available = [update, gopls];
    await refreshTools();
    useTools.setState({ updates: { [update.name]: update, [gopls.name]: gopls } });
    const install = vi.spyOn(backend, "install");
    expect(await downloadAllToolUpdates()).toEqual([update, gopls]);
    expect(backend.downloaded).toEqual([update, gopls]);
    expect(install).not.toHaveBeenCalled();
    expect(notes).toHaveLength(1);
    expect(notes[0]).toMatchObject({
      title: "Language server updates are ready to install",
      body: "rust-analyzer 1.85.0 → 1.86.0, gopls 0.16.0 → 0.17.0",
    });
    notes[0]!.actions![0]!.run();
    await vi.waitFor(() => expect(install).toHaveBeenCalledTimes(2));
  });
});
