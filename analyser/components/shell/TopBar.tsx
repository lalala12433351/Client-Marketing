"use client";

import { Bell, Menu, Search } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui/Avatar";
import { Logo } from "./Logo";

type TopBarProps = {
  onMenuClick?: () => void;
  searchPlaceholder?: string;
  onSearchClick?: () => void;
  /** Workspace or account name shown on the right. */
  accountName: string;
  accountInitials: string;
  accountColor?: string;
  /** Replace the default account button, e.g. with a workspace switcher. */
  accountSlot?: ReactNode;
  notificationCount?: number;
};

export function TopBar({
  onMenuClick,
  searchPlaceholder = "Search",
  onSearchClick,
  accountName,
  accountInitials,
  accountColor,
  accountSlot,
  notificationCount = 0,
}: TopBarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-topbar items-center gap-3 border-b border-topbar-border bg-topbar px-3 backdrop-blur-md sm:px-4">
      <button
        type="button"
        onClick={onMenuClick}
        className="grid size-9 place-items-center rounded-md text-fg hover:bg-topbar-input md:hidden"
        aria-label="Open navigation"
      >
        <Menu className="size-5" />
      </button>

      <Link href="/" className="flex shrink-0 items-center rounded-md md:w-[calc(var(--spacing-sidebar)-1rem)]">
        <Logo inverse={false} />
      </Link>

      <div className="flex flex-1 justify-center">
        <button
          type="button"
          onClick={onSearchClick}
          className="group hidden h-8 w-full max-w-[32rem] items-center gap-2 rounded-md border border-border bg-topbar-search px-2.5 text-left text-fg-secondary transition-colors hover:border-border-strong hover:text-fg sm:flex"
        >
          <Search className="size-4" />
          <span className="flex-1 text-base">{searchPlaceholder}</span>
          <kbd className="font-sans text-xs text-fg-secondary">⌘ K</kbd>
        </button>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onSearchClick}
          className="grid size-9 place-items-center rounded-md text-fg hover:bg-topbar-input sm:hidden"
          aria-label="Search"
        >
          <Search className="size-5" />
        </button>
        <button
          type="button"
          className="relative grid size-9 place-items-center rounded-md text-fg transition-colors hover:bg-topbar-input"
          aria-label={notificationCount ? `Notifications, ${notificationCount} unread` : "Notifications"}
        >
          <Bell className="size-[18px]" />
          {notificationCount > 0 && (
            <span className="tabular absolute right-1 top-1 min-w-4 rounded-full bg-critical px-1 text-center text-[10px] font-semibold leading-4 text-white ring-2 ring-sidebar">
              {notificationCount > 9 ? "9+" : notificationCount}
            </span>
          )}
        </button>
        <span aria-hidden className="mx-1.5 h-5 w-px bg-border-strong" />
        {accountSlot ?? (
          <button
            type="button"
            className={cn(
              "flex h-9 items-center gap-2 rounded-md pl-3 pr-1 text-base font-medium text-fg transition-colors hover:bg-topbar-input",
            )}
          >
            <span className="hidden max-w-40 truncate sm:inline">{accountName}</span>
            <Avatar initials={accountInitials} color={accountColor} size="sm" square />
          </button>
        )}
      </div>
    </header>
  );
}
