// react-pdf/renderer primitives only, no DOM elements.
import {
  Document,
  Page,
  View,
  Text,
  StyleSheet,
} from "@react-pdf/renderer";
import { AGENT_LABELS, type GovernanceEvent } from "@/types/governance";
import { actionLabel, reviewLabel, type Messages } from "@/lib/messages";

const styles = StyleSheet.create({
  page:        { padding: 40, fontSize: 9, fontFamily: "Helvetica" },
  title:       { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  subtitle:    { fontSize: 10, color: "#666", marginBottom: 6 },
  section:     { marginTop: 18, marginBottom: 8, fontSize: 11, fontWeight: "bold", color: "#111" },
  divider:     { borderBottom: "1px solid #e5e7eb", marginBottom: 6 },
  row:         { flexDirection: "row", paddingVertical: 5, borderBottom: "0.5px solid #e5e7eb" },
  headerRow:   { flexDirection: "row", paddingVertical: 5, borderBottom: "1px solid #d1d5db", backgroundColor: "#f9fafb" },
  cell:        { flex: 1, paddingHorizontal: 3, color: "#374151" },
  cellHdr:     { flex: 1, paddingHorizontal: 3, fontWeight: "bold", color: "#111" },
  cellWide:    { flex: 3, paddingHorizontal: 3, color: "#374151" },
  cellHdrWide: { flex: 3, paddingHorizontal: 3, fontWeight: "bold", color: "#111" },
  badge:       { borderRadius: 3, paddingHorizontal: 5, paddingVertical: 2, fontSize: 8 },
  statGrid:    { flexDirection: "row", gap: 12, marginTop: 4 },
  statBox:     { flex: 1, padding: 10, backgroundColor: "#f3f4f6", borderRadius: 6 },
  statLabel:   { fontSize: 7, color: "#6b7280", marginBottom: 3, textTransform: "uppercase" },
  statValue:   { fontSize: 14, fontWeight: "bold", color: "#111" },
});

function confidenceLabel(c: number | null, intl: string, na: string): string {
  if (c === null) return na;
  return c.toLocaleString(intl, { style: "percent", maximumFractionDigits: 0 });
}

interface Props {
  events: GovernanceEvent[];
  generatedAt: string;
  /** The visitor's catalogue and Intl locale: the PDF is rendered outside React's tree, so they come as props. */
  t: Messages;
  intl: string;
  userEmail?: string;
  filters?: { dateFrom?: string; dateTo?: string; agents?: string[] };
}

export function AuditPdfDocument({ events, generatedAt, t, intl, userEmail, filters }: Props) {
  const p = t.pdf;
  const n = (v: number) => v.toLocaleString(intl);
  const conf = (c: number | null) => confidenceLabel(c, intl, t.notAvailable);
  const hilRequired    = events.filter((e) => e.human_in_loop === "required").length;
  const hilRecommended = events.filter((e) => e.human_in_loop === "recommended").length;
  const lowConf        = events.filter((e) => e.confidence !== null && e.confidence < 0.65).length;
  const avgConf        = events.filter((e) => e.confidence !== null).reduce((s, e) => s + (e.confidence ?? 0), 0) /
    (events.filter((e) => e.confidence !== null).length || 1);

  return (
    <Document
      title={p.title}
      author="Dome Governance Dashboard"
      creator="Dome Governance Dashboard"
    >
      <Page size="A4" style={styles.page}>
        {/* Cover */}
        <Text style={styles.title}>{p.title}</Text>
        <Text style={styles.subtitle}>{p.generated}: {new Date(generatedAt).toLocaleString(intl)}</Text>
        {userEmail && <Text style={styles.subtitle}>{p.user}: {userEmail}</Text>}
        {filters?.dateFrom && (
          <Text style={styles.subtitle}>
            {p.period}: {filters.dateFrom}{filters.dateTo ? ` ${p.periodTo} ${filters.dateTo}` : ""}
          </Text>
        )}
        {filters?.agents?.length && (
          <Text style={styles.subtitle}>
            {p.tools}: {filters.agents.map((a) => AGENT_LABELS[a] ?? a).join(", ")}
          </Text>
        )}

        <View style={styles.divider} />

        {/* Summary */}
        <Text style={styles.section}>{p.summary}</Text>
        <View style={styles.statGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>{p.total}</Text>
            <Text style={styles.statValue}>{n(events.length)}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>{p.reviewRequired}</Text>
            <Text style={styles.statValue}>{n(hilRequired)}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>{p.reviewRecommended}</Text>
            <Text style={styles.statValue}>{n(hilRecommended)}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>{p.lowConfidence}</Text>
            <Text style={styles.statValue}>{n(lowConf)}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>{p.avgConfidence}</Text>
            <Text style={styles.statValue}>{conf(avgConf)}</Text>
          </View>
        </View>

        {/* Event table */}
        <Text style={styles.section}>{p.events(n(events.length))}</Text>
        <View style={styles.headerRow}>
          <Text style={[styles.cellHdr, { flex: 2 }]}>{p.headers[0]}</Text>
          <Text style={styles.cellHdr}>{p.headers[1]}</Text>
          <Text style={styles.cellHdr}>{p.headers[2]}</Text>
          <Text style={styles.cellHdrWide}>{p.headers[3]}</Text>
          <Text style={styles.cellHdr}>{p.headers[4]}</Text>
          <Text style={styles.cellHdr}>{p.headers[5]}</Text>
        </View>

        {events.map((ev) => (
          <View key={ev.id} style={styles.row}>
            <Text style={[styles.cell, { flex: 2 }]}>
              {new Date(ev.timestamp).toLocaleString(intl, { dateStyle: "short", timeStyle: "short" })}
            </Text>
            <Text style={styles.cell}>{AGENT_LABELS[ev.agent_id] ?? ev.agent_id}</Text>
            <Text style={styles.cell}>{actionLabel(t, ev.action_type)}</Text>
            <Text style={styles.cellWide}>{ev.output_summary.slice(0, 120)}{ev.output_summary.length > 120 ? "…" : ""}</Text>
            <Text style={styles.cell}>{conf(ev.confidence)}</Text>
            <Text style={styles.cell}>{reviewLabel(t, ev.human_in_loop)}</Text>
          </View>
        ))}

        {/* Footer */}
        <View style={{ marginTop: 24 }}>
          <Text style={{ fontSize: 7, color: "#9ca3af" }}>
            {p.footer}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
