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
    <header className="fixed inset-x-0 top-0 z-30 flex h-topbar items-center gap-3 bg-topbar px-3 sm:px-4">
      <button
        type="button"
        onClick={onMenuClick}
        className="grid size-9 place-items-center rounded-md text-fg-inverse hover:bg-topbar-input md:hidden"
        aria-label="Open navigation"
      >
        <Menu className="size-5" />
      </button>

      <Link href="/" className="flex shrink-0 items-center rounded-md md:w-[calc(var(--spacing-sidebar)-1rem)]">
        <Logo />
      </Link>

      <div className="flex flex-1 justify-center">
        <button
          type="button"
          onClick={onSearchClick}
          className="group hidden h-9 w-full max-w-[40rem] items-center gap-2 rounded-md border border-white/10 bg-topbar-input px-3 text-left text-fg-inverse-secondary transition-colors hover:bg-topbar-input-hover sm:flex"
        >
          <Search className="size-4" />
          <span className="flex-1 text-base">{searchPlaceholder}</span>
          <kbd className="font-sans text-xs text-fg-inverse-secondary">⌘ K</kbd>
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onSearchClick}
          className="grid size-9 place-items-center rounded-md text-fg-inverse hover:bg-topbar-input sm:hidden"
          aria-label="Search"
        >
          <Search className="size-5" />
        </button>
        <button
          type="button"
          className="relative grid size-9 place-items-center rounded-md bg-topbar-input text-fg-inverse transition-colors hover:bg-topbar-input-hover"
          aria-label={notificationCount ? `Notifications, ${notificationCount} unread` : "Notifications"}
        >
          <Bell className="size-[18px]" />
          {notificationCount > 0 && (
            <span className="tabular absolute -right-1 -top-1 min-w-4 rounded-md bg-critical px-1 text-center text-[11px] font-semibold leading-4 text-white">
              {notificationCount > 9 ? "9+" : notificationCount}
            </span>
          )}
        </button>
        {accountSlot ?? (
          <button
            type="button"
            className={cn(
              "flex h-9 items-center gap-2 rounded-md bg-topbar-input pl-3 pr-1 text-base font-medium text-white transition-colors hover:bg-topbar-input-hover",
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
