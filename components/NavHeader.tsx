"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ToolHeader } from "@dome-layer/dome-ui";
import { useT } from "@/lib/i18n";

function renderLink(props: {
  href: string;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  "aria-label"?: string;
  "aria-current"?: "page";
  onClick?: () => void;
}) {
  return (
    <Link
      href={props.href}
      className={props.className}
      style={props.style}
      aria-label={props["aria-label"]}
      aria-current={props["aria-current"]}
      onClick={props.onClick}
    >
      {props.children}
    </Link>
  );
}

export function NavHeader() {
  const pathname = usePathname();
  const t = useT();
  const navLinks = [
    { label: t.nav.events, href: "/events" },
    { label: t.nav.workflow, href: "/runs" },
    { label: t.nav.compliance, href: "/compliance" },
    { label: t.nav.export, href: "/export" },
  ];

  return (
    <ToolHeader
      toolName="Governance Dashboard"
      renderLink={renderLink}
      navLinks={navLinks}
      languages
      currentPath={pathname ?? undefined}
    />
  );
}
