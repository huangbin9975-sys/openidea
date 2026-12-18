import clsx from "clsx";
import { FormGroup, NumberInput, Row, Section, Toggle } from "@/features/settings/components/Form";
import { useSetting } from "@/features/settings/components/context";
import { closeSettings } from "@/features/settings/model/staging";
import { Button, T } from "@/ui";
import { openWorkspaceObservability } from "./observabilityModel";
import page from "./SettingsPage.module.css";

export function ObservabilitySettingsPage() {
  const [enabled, setEnabled] = useSetting<boolean>("agents.observability.enabled");
  const [minSessions, setMinSessions] = useSetting<number>("agents.observability.deadWeightMinSessions");

  return (
    <div className={clsx(page.page)} data-testid="observability-settings-page">
      <p className={page.lead}>
        <T>
          Agent Observability tracks MCP servers, built-in tools, skills, memory/rules, and plugin usage per task, turn,
          and subagent locally with zero mandatory cloud dependency.
        </T>
      </p>

      <FormGroup>
        <Section title="Local Ledger & Dead-Weight Analysis">
          <Toggle
            label="Enable local observability index"
            hint="Persist compact per-task JSONL usage summaries for cross-task workspace analytics."
            checked={enabled ?? true}
            onChange={(v) => setEnabled(v)}
          />
          <Row
            label="Dead-weight session threshold"
            hint="Minimum attached sessions with zero invocations before flagging an unused MCP server, plugin, or skill."
          >
            <NumberInput
              value={minSessions ?? 3}
              min={1}
              max={50}
              onChange={(v) => setMinSessions(Math.max(1, Math.min(50, Math.round(v))))}
            />
          </Row>
        </Section>
      </FormGroup>

      <div style={{ marginTop: "var(--space-3)" }}>
        <Button
          size="small"
          icon="toolwindow-profiler"
          onClick={() => {
            void openWorkspaceObservability()
              .catch(() => {})
              .finally(closeSettings);
          }}
        >
          <T>Open Agent Observability</T>
        </Button>
      </div>
    </div>
  );
}
