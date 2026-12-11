"use client";

import { useCallback, useState, type ReactNode } from "react";
import type { NavLink, NavSection } from "./nav";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

type AppShellProps = {
  nav: NavSection[];
  /** Where the logo links to. */
  homeHref?: string;
  navFooter?: NavLink[];
  accountName: string;
  accountInitials: string;
  accountColor?: string;
  accountSlot?: ReactNode;
  notificationCount?: number;
  searchPlaceholder?: string;
  onSearchClick?: () => void;
  children: ReactNode;
};

/** Dark top bar + grey sidebar + scrolling canvas. */
export function AppShell({ nav, navFooter, children, ...top }: AppShellProps) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <div className="min-h-dvh bg-canvas">
      <TopBar onMenuClick={() => setOpen(true)} {...top} />
      <Sidebar sections={nav} footer={navFooter} open={open} onClose={close} />
      <main className="pt-topbar md:pl-sidebar">{children}</main>
    </div>
  );
}

/** Centred content column with the page title row. */
export function Page({
  title,
  description,
  actions,
  children,
  narrow,
}: {
  title: ReactNode;
  /** One line under the title: "5 clients · 3 active", the site address. */
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  narrow?: boolean;
}) {
  return (
    <div className={narrow ? "mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8" : "mx-auto max-w-page px-4 py-6 sm:px-6 sm:py-8"}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="heading-page">{title}</h1>
          {description && <p className="caption mt-0.5">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}

/** Section heading between groups of cards ("Finances breakdown" style). */
export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mt-4 flex items-center justify-between gap-3">
      <h2 className="heading-section">{children}</h2>
      {action}
    </div>
  );
}
