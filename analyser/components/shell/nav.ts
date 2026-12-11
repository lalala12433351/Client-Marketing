import type { LucideIcon } from "lucide-react";

export type NavLink = {
  label: string;
  href: string;
  icon?: LucideIcon;
  /** Small count shown on the right, e.g. unread messages. */
  count?: number;
  /**
   * Paths that count as this item, instead of everything under `href`. Lets a top-level `/admin`
   * stay unselected on `/admin/inbox`.
   */
  match?: string[];
  children?: { label: string; href: string }[];
};

export type NavSection = {
  /** Omit for the top, untitled group. */
  title?: string;
  /** Optional link the section header points to (renders a chevron). */
  href?: string;
  items: NavLink[];
};
