"use client";

import { AuthGuard, Badge } from "@dome-layer/dome-ui";
import Link from "next/link";
import { useWorkflowRuns, type WorkflowRun } from "@/hooks/useWorkflowRuns";
import { useIntlLocale, useT } from "@/lib/i18n";
import type { Messages } from "@/lib/messages";

function money(amount: number | null, currency: string | null, intl: string): string {
  if (amount == null) return "";
  try {
    return new Intl.NumberFormat(intl, {
      style: "currency",
      currency: currency || "EUR",
    }).format(amount);
  } catch {
    return `${amount} ${currency ?? ""}`.trim();
  }
}

function TerminalBadge({ run, t }: { run: WorkflowRun; t: Messages }) {
  if (run.terminal === "invoice_approved") return <Badge variant="success">{t.runs.approved}</Badge>;
  if (run.terminal === "invoice_rejected") return <Badge variant="error">{t.runs.rejected}</Badge>;
  return <Badge variant="warning">{t.runs.inProgress}</Badge>;
}

export default function RunsPage() {
  const { runs, loading, error } = useWorkflowRuns();
  const t = useT();
  const intl = useIntlLocale();

  return (
    <AuthGuard>
      <main className="flex-1 max-w-[960px] mx-auto w-full px-6 md:px-8 py-10">
        <h1
          className="text-xl font-semibold mb-2 tracking-dome-tight"
          style={{ color: "var(--color-text-primary)" }}
        >
          {t.runs.title}
        </h1>
        <p className="text-sm mb-6" style={{ color: "var(--color-text-secondary)" }}>
          {t.runs.intro}
        </p>

        {loading && (
          <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>
            {t.loading}
          </p>
        )}
        {error && (
          <p className="text-sm" style={{ color: "var(--color-error)" }}>
            {error}
          </p>
        )}
        {!loading && !error && runs.length === 0 && (
          <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>
            {t.runs.none}
          </p>
        )}

        <div className="grid gap-3">
          {runs.map((run) => (
            <Link key={run.workflow_run_id} href={`/runs/${run.workflow_run_id}`} className="block">
              <div
                className="rounded-dome-card p-4 section-animate"
                style={{
                  background: "var(--color-bg-base)",
                  border: "1px solid var(--color-border-default)",
                }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium" style={{ color: "var(--color-text-primary)" }}>
                      {run.vendor ?? t.runs.untitled}
                      {run.amount != null && (
                        <span style={{ color: "var(--color-text-secondary)" }}>
                          {" "}
                          · {money(run.amount, run.currency, intl)}
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-xs mt-0.5" style={{ color: "var(--color-text-tertiary)" }}>
                      {run.workflow_run_id}
                    </div>
                  </div>
                  <TerminalBadge run={run} t={t} />
                </div>
                <div
                  className="flex items-center gap-2 mt-3 text-xs flex-wrap"
                  style={{ color: "var(--color-text-tertiary)" }}
                >
                  <span>{t.runs.steps(run.events.length, run.events.length.toLocaleString(intl))}</span>
                  <span>·</span>
                  <span>{t.runs.tools(run.agents.length, run.agents.length.toLocaleString(intl))}</span>
                  <span>·</span>
                  <span>
                    {new Date(run.started_at).toLocaleString(intl, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </AuthGuard>
  );
}
