"use client";

import Link from "next/link";
import { AuthGuard } from "@dome-layer/dome-ui";
import { LayoutGrid, FileText, ShieldCheck, Download } from "lucide-react";
import { useT } from "@/lib/i18n";

const sections = [
  { href: "/events", icon: LayoutGrid, key: "events" },
  { href: "/compliance", icon: ShieldCheck, key: "compliance" },
  { href: "/export", icon: Download, key: "export" },
] as const;

export default function DashboardPage() {
  const t = useT();
  return (
    <AuthGuard>
      <main className="flex-1 max-w-[1152px] mx-auto w-full px-6 md:px-8 py-12 section-animate section-delay-0">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <FileText
              size={22}
              strokeWidth={1.5}
              style={{ color: "var(--color-accent)" }}
            />
            <h1
              className="text-2xl font-semibold tracking-dome-tight"
              style={{ color: "var(--color-text-primary)" }}
            >
              Governance Dashboard
            </h1>
          </div>
          <p
            className="text-sm max-w-xl"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {t.home.intro}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sections.map(({ href, icon: Icon, key }, i) => (
            <Link
              key={href}
              href={href}
              className={`block p-6 rounded-dome-card border transition-colors section-animate section-delay-${i + 1}`}
              style={{
                background: "var(--color-bg-base)",
                borderColor: "var(--color-border-default)",
              }}
            >
              <div className="flex items-center gap-2 mb-3">
                <Icon
                  size={16}
                  strokeWidth={1.75}
                  style={{ color: "var(--color-accent)" }}
                />
                <span
                  className="font-semibold text-sm"
                  style={{ color: "var(--color-text-primary)" }}
                >
                  {t.home[key].label}
                </span>
              </div>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {t.home[key].desc}
              </p>
            </Link>
          ))}
        </div>
      </main>
    </AuthGuard>
  );
}
