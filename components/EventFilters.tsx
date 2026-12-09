"use client";

import { useId } from "react";
import { Badge } from "@dome-layer/dome-ui";
import { AGENT_IDS, AGENT_LABELS, type EventFilters } from "@/types/governance";
import { useT } from "@/lib/i18n";

interface Props {
  filters: EventFilters;
  onChange: (filters: EventFilters) => void;
}

const inputBase =
  "text-sm rounded-dome border px-3 py-1.5 bg-transparent focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]";

export function EventFilters({ filters, onChange }: Props) {
  const t = useT();
  const id = useId();
  function update(patch: Partial<EventFilters>) {
    onChange({ ...filters, ...patch });
  }

  function toggleAgent(id: string) {
    const current = filters.agent_ids ?? [];
    const next = current.includes(id)
      ? current.filter((a) => a !== id)
      : [...current, id];
    update({ agent_ids: next.length ? next : undefined });
  }

  const hasFilters =
    (filters.agent_ids?.length ?? 0) > 0 ||
    filters.date_from ||
    filters.date_to ||
    filters.human_in_loop ||
    filters.min_confidence !== undefined;

  return (
    <div
      className="mb-6 p-4 rounded-dome-card border"
      style={{
        background: "var(--color-bg-base)",
        borderColor: "var(--color-border-default)",
      }}
    >
      <div className="flex flex-wrap gap-4 items-end">
        {/* Agent filter */}
        <div className="flex flex-col gap-1.5">
          <span
            id={`${id}-tool`}
            className="text-xs font-semibold uppercase tracking-dome"
            style={{ color: "var(--color-text-tertiary)" }}
          >
            {t.filters.tool}
          </span>
          <div role="group" aria-labelledby={`${id}-tool`} className="flex flex-wrap gap-1.5">
            {AGENT_IDS.map((agentId) => {
              const active = (filters.agent_ids ?? []).includes(agentId);
              return (
                <button
                  key={agentId}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleAgent(agentId)}
                >
                  <Badge variant={active ? "accent" : "default"}>
                    {AGENT_LABELS[agentId]}
                  </Badge>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date range */}
        <div className="flex gap-2 items-center">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${id}-from`}
              className="text-xs font-semibold uppercase tracking-dome"
              style={{ color: "var(--color-text-tertiary)" }}
            >
              {t.filters.from}
            </label>
            <input
              id={`${id}-from`}
              type="date"
              value={filters.date_from ?? ""}
              onChange={(e) => update({ date_from: e.target.value || undefined })}
              className={inputBase}
              style={{ borderColor: "var(--color-border-default)", color: "var(--color-text-primary)" }}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${id}-to`}
              className="text-xs font-semibold uppercase tracking-dome"
              style={{ color: "var(--color-text-tertiary)" }}
            >
              {t.filters.to}
            </label>
            <input
              id={`${id}-to`}
              type="date"
              value={filters.date_to ?? ""}
              onChange={(e) => update({ date_to: e.target.value || undefined })}
              className={inputBase}
              style={{ borderColor: "var(--color-border-default)", color: "var(--color-text-primary)" }}
            />
          </div>
        </div>

        {/* Human-in-loop */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${id}-review`}
            className="text-xs font-semibold uppercase tracking-dome"
            style={{ color: "var(--color-text-tertiary)" }}
          >
            {t.filters.review}
          </label>
          <select
            id={`${id}-review`}
            value={filters.human_in_loop ?? ""}
            onChange={(e) => update({ human_in_loop: e.target.value || undefined })}
            className={inputBase}
            style={{ borderColor: "var(--color-border-default)", color: "var(--color-text-primary)" }}
          >
            <option value="">{t.filters.all}</option>
            <option value="required">{t.review.required}</option>
            <option value="recommended">{t.review.recommended}</option>
            <option value="not_required">{t.review.not_required}</option>
          </select>
        </div>

        {/* Min confidence */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${id}-confidence`}
            className="text-xs font-semibold uppercase tracking-dome"
            style={{ color: "var(--color-text-tertiary)" }}
          >
            {t.filters.minConfidence}
          </label>
          <select
            id={`${id}-confidence`}
            value={filters.min_confidence ?? ""}
            onChange={(e) => {
              const v = e.target.value;
              update({ min_confidence: v === "" ? undefined : parseFloat(v) });
            }}
            className={inputBase}
            style={{ borderColor: "var(--color-border-default)", color: "var(--color-text-primary)" }}
          >
            <option value="">{t.filters.any}</option>
            <option value="0.8">{t.filters.high}</option>
            <option value="0.65">{t.filters.medium}</option>
            <option value="0.5">{t.filters.low}</option>
          </select>
        </div>

        {/* Clear */}
        {hasFilters && (
          <button
            type="button"
            onClick={() => onChange({})}
            className="text-xs font-medium underline underline-offset-2 self-end pb-2"
            style={{ color: "var(--color-text-tertiary)" }}
          >
            {t.filters.clear}
          </button>
        )}
      </div>
    </div>
  );
}
