"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n";

/**
 * The 404 page in this tool's own styling. Without it Next serves its default page, which forces a
 * white body, so the dark theme's footer text landed on white (axe `color-contrast`, 2026-12-09).
 */
export function NotFound() {
  const t = useT();
  return (
    <main className="flex-1 max-w-[1152px] mx-auto w-full px-6 md:px-8 py-16">
      <h1
        className="text-2xl font-semibold tracking-dome-tight mb-2"
        style={{ color: "var(--color-text-primary)" }}
      >
        {t.notFound.title}
      </h1>
      <p className="text-sm mb-6" style={{ color: "var(--color-text-secondary)" }}>
        {t.notFound.body}
      </p>
      <Link href="/" className="text-sm font-medium" style={{ color: "var(--color-text-accent)" }}>
        {t.notFound.back}
      </Link>
    </main>
  );
}
