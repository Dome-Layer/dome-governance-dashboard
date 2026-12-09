"use client";

import Link from "next/link";
import { ArrowLeft, Hash } from "lucide-react";
import { Badge } from "@dome-layer/dome-ui";
import { AGENT_LABELS, type GovernanceEvent } from "@/types/governance";
import { NOT_FOUND } from "@/hooks/useGovernanceEvents";
import { percent, useIntlLocale, useT } from "@/lib/i18n";
import { actionLabel, reviewLabel } from "@/lib/messages";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 py-3" style={{ borderBottom: "1px solid var(--color-border-subtle)" }}>
      <span className="text-xs font-semibold uppercase tracking-dome w-40 shrink-0 mt-0.5" style={{ color: "var(--color-text-tertiary)" }}>
        {label}
      </span>
      <div className="flex-1 text-sm" style={{ color: "var(--color-text-primary)" }}>
        {children}
      </div>
    </div>
  );
}

function ConfidenceBar({ value }: { value: number }) {
  const intl = useIntlLocale();
  const pct = Math.round(value * 100);
  const color = value >= 0.8 ? "var(--color-success)" : value >= 0.5 ? "var(--color-warning)" : "var(--color-error)";
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--color-bg-muted)" }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-xs font-semibold tabular-nums" style={{ color }}>{percent(value, intl)}</span>
    </div>
  );
}

interface Props {
  event: GovernanceEvent | null;
  loading: boolean;
  error: string | null;
}

export function EventDetail({ event, loading, error }: Props) {
  const t = useT();
  const intl = useIntlLocale();
  if (loading) {
    return (
      <div className="space-y-3">
        <div className="skeleton h-6 w-48 rounded-dome" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-10 rounded-dome" />
        ))}
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="py-12 text-center">
        <p className="text-sm mb-4" style={{ color: "var(--color-text-secondary)" }}>
          {error && error !== NOT_FOUND ? error : t.detail.notFound}
        </p>
        <Link href="/events" className="text-sm font-medium" style={{ color: "var(--color-text-accent)" }}>
          {t.detail.back}
        </Link>
      </div>
    );
  }

  const hilVariant = event.human_in_loop === "required" ? "error" : event.human_in_loop === "recommended" ? "warning" : "success";

  return (
    <div className="section-animate section-delay-0">
      <Link
        href="/events"
        className="inline-flex items-center gap-1.5 text-xs mb-6 font-medium"
        style={{ color: "var(--color-text-tertiary)" }}
      >
        <ArrowLeft size={13} /> {t.detail.events}
      </Link>

      <h1 className="text-lg font-semibold mb-1 tracking-dome-tight" style={{ color: "var(--color-text-primary)" }}>
        {t.detail.title}
      </h1>
      <p className="text-xs mb-6 font-mono" style={{ color: "var(--color-text-tertiary)" }}>{event.id}</p>

      <div
        className="rounded-dome-card border"
        style={{ background: "var(--color-bg-base)", borderColor: "var(--color-border-default)" }}
      >
        <div className="px-6">
          <Row label={t.detail.timestamp}>
            <span className="tabular-nums">
              {new Date(event.timestamp).toLocaleString(intl, {
                dateStyle: "long",
                timeStyle: "medium",
              })}
            </span>
          </Row>

          <Row label={t.detail.tool}>
            <Badge variant="accent">{AGENT_LABELS[event.agent_id] ?? event.agent_id}</Badge>
          </Row>

          <Row label={t.detail.action}>
            <span style={{ color: "var(--color-text-secondary)" }}>
              {actionLabel(t, event.action_type)}
            </span>
          </Row>

          <Row label={t.detail.summary}>
            <span className="leading-relaxed">{event.output_summary}</span>
          </Row>

          {event.confidence !== null && (
            <Row label={t.detail.confidence}>
              <ConfidenceBar value={event.confidence} />
            </Row>
          )}

          <Row label={t.detail.review}>
            <Badge variant={hilVariant}>
              {reviewLabel(t, event.human_in_loop)}
            </Badge>
          </Row>

          {event.rules_applied.length > 0 && (
            <Row label={t.detail.rulesApplied}>
              <div className="flex flex-wrap gap-1.5">
                {event.rules_applied.map((r) => (
                  <Badge key={r} variant={event.rules_triggered.includes(r) ? "warning" : "default"}>
                    {r}
                  </Badge>
                ))}
              </div>
            </Row>
          )}

          {event.rules_triggered.length > 0 && (
            <Row label={t.detail.rulesTriggered}>
              <div className="flex flex-wrap gap-1.5">
                {event.rules_triggered.map((r) => (
                  <Badge key={r} variant="error">{r}</Badge>
                ))}
              </div>
            </Row>
          )}

          <Row label={t.detail.inputHash}>
            <span className="font-mono text-xs flex items-center gap-1.5" style={{ color: "var(--color-text-tertiary)" }}>
              <Hash size={11} />
              {event.input_hash.slice(0, 16)}…
            </span>
          </Row>

          {event.workflow_run_id && (
            <Row label={t.detail.workflowRun}>
              <span className="font-mono text-xs" style={{ color: "var(--color-text-secondary)" }}>
                {event.workflow_run_id}
              </span>
            </Row>
          )}

          {Object.keys(event.metadata).length > 0 && (
            <Row label={t.detail.metadata}>
              <pre
                tabIndex={0}
                className="text-xs overflow-x-auto rounded-dome p-3 font-mono leading-relaxed"
                style={{ background: "var(--color-bg-muted)", color: "var(--color-text-secondary)" }}
              >
                {JSON.stringify(event.metadata, null, 2)}
              </pre>
            </Row>
          )}
        </div>
      </div>
    </div>
  );
}
