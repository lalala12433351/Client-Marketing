"use client";

import { ChevronRight, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { NavLink, NavSection } from "./nav";

type SidebarProps = {
  sections: NavSection[];
  footer?: NavLink[];
  open: boolean;
  onClose: () => void;
};

export function Sidebar({ sections, footer, open, onClose }: SidebarProps) {
  const pathname = usePathname();

  // Close the mobile drawer on navigation and on Escape.
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const nav = (
    <nav className="flex h-full flex-col gap-4 overflow-y-auto px-2 py-3" aria-label="Main">
      {sections.map((section, i) => (
        <div key={section.title ?? i} className="flex flex-col gap-0.5">
          {section.title && <SectionHeader title={section.title} href={section.href} />}
          {section.items.map((item) => (
            <NavItem key={item.href} item={item} pathname={pathname} />
          ))}
        </div>
      ))}
      {footer && (
        <div className="mt-auto flex flex-col gap-0.5 pt-4">
          {footer.map((item) => (
            <NavItem key={item.href} item={item} pathname={pathname} />
          ))}
        </div>
      )}
    </nav>
  );

  return (
    <>
      <aside className="fixed bottom-0 left-0 top-topbar z-20 hidden w-sidebar bg-sidebar md:block">{nav}</aside>

      {open && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 animate-fade-in bg-overlay" onClick={onClose} />
          <aside className="absolute inset-y-0 left-0 flex w-[min(18rem,85vw)] animate-slide-in flex-col bg-sidebar shadow-modal">
            <div className="flex h-topbar items-center justify-end px-2">
              <button
                type="button"
                onClick={onClose}
                className="grid size-9 place-items-center rounded-md hover:bg-nav-hover"
                aria-label="Close navigation"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1">{nav}</div>
          </aside>
        </div>
      )}
    </>
  );
}

function SectionHeader({ title, href }: { title: string; href?: string }) {
  const content: ReactNode = (
    <>
      <span>{title}</span>
      {href && <ChevronRight className="size-4" />}
    </>
  );
  const cls = "flex h-8 items-center justify-between rounded-md px-2 text-sm font-semibold text-fg-secondary";
  return href ? (
    <Link href={href} className={cn(cls, "hover:bg-nav-hover")}>
      {content}
    </Link>
  ) : (
    <div className={cls}>{content}</div>
  );
}

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function NavItem({ item, pathname }: { item: NavLink; pathname: string }) {
  const active = isActive(pathname, item.href);
  const childActive = item.children?.some((c) => isActive(pathname, c.href));
  const expanded = active || childActive;
  const Icon = item.icon;

  return (
    <div>
      <Link
        href={item.href}
        aria-current={active && !childActive ? "page" : undefined}
        className={cn(
          "flex h-8 items-center gap-2.5 rounded-md px-2 text-base font-semibold text-fg transition-colors",
          expanded ? "bg-nav-active shadow-[0_1px_0_0_rgb(0_0_0/0.06)]" : "hover:bg-nav-hover",
        )}
      >
        {Icon && <Icon className="size-[18px] shrink-0" strokeWidth={2.2} />}
        <span className="flex-1 truncate">{item.label}</span>
        {item.count != null && item.count > 0 && (
          <span className="tabular min-w-5 rounded-md bg-neutral-bg px-1.5 text-center text-xs font-semibold leading-5">
            {item.count}
          </span>
        )}
      </Link>
      {expanded && item.children && (
        <div className="mt-0.5 flex flex-col gap-0.5">
          {item.children.map((child) => {
            const on = isActive(pathname, child.href);
            return (
              <Link
                key={child.href}
                href={child.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex h-8 items-center rounded-md pl-[2.375rem] pr-2 text-base transition-colors",
                  on ? "bg-nav-hover font-semibold text-fg" : "font-medium text-fg-secondary hover:bg-nav-hover",
                )}
              >
                {child.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
