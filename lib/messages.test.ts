import { describe, expect, it } from "vitest";
import { MESSAGES, actionLabel, reviewLabel, type ActionType } from "./messages";

/** The shape of a catalogue, with functions and arrays reduced to markers, for comparing languages. */
function shape(value: unknown): unknown {
  if (typeof value === "function") return `fn/${value.length}`;
  if (Array.isArray(value)) return `array/${value.length}`;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, shape((value as Record<string, unknown>)[key])])
    );
  }
  return typeof value;
}

const LOCALES = ["en", "it", "nl", "de"] as const;

/** Every action type the tools write today, including Agent Flow's email intake. */
const ACTION_TYPES: ActionType[] = [
  "process_analysis",
  "deliberation",
  "extraction",
  "eval_judgment",
  "dashboard_generation",
  "qa_query",
  "invoice_received",
  "intake_rejected",
  "rules_evaluated",
  "human_approval",
  "invoice_approved",
  "invoice_rejected",
];

describe('Governance Dashboard catalogue (roadmap row "tools in every site language")', () => {
  it("has the same keys, functions and list lengths in every language", () => {
    const english = shape(MESSAGES.en);
    for (const locale of ["it", "nl", "de"] as const) {
      expect(shape(MESSAGES[locale]), locale).toEqual(english);
    }
  });

  it("labels every action type and review state", () => {
    for (const locale of LOCALES) {
      const t = MESSAGES[locale];
      for (const type of ACTION_TYPES) {
        expect(t.actionType[type], `${locale} ${type}`).toBeTruthy();
        expect(actionLabel(t, type)).not.toBe(type);
      }
      for (const state of ["required", "recommended", "not_required", "completed"]) {
        expect(reviewLabel(t, state), `${locale} ${state}`).not.toBe(state);
      }
    }
  });

  it("shows an unknown action type or review state as written", () => {
    expect(actionLabel(MESSAGES.de, "something_new")).toBe("something_new");
    expect(reviewLabel(MESSAGES.it, "escalated")).toBe("escalated");
  });

  it("counts in the right number", () => {
    expect(MESSAGES.en.events.count(1, "1", "1", "1")).toBe("1 event · page 1 of 1");
    expect(MESSAGES.de.events.count(12, "12", "1", "2")).toBe("12 Ereignisse · Seite 1 von 2");
    expect(MESSAGES.it.runs.steps(1, "1")).toBe("1 passo");
    expect(MESSAGES.nl.runs.tools(3, "3")).toBe("3 tools");
  });
});
