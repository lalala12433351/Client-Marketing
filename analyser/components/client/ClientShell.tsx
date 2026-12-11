"use client";

import { ChevronDown, Globe, Home, LogOut, Megaphone, MessageSquare, Search, SearchCheck, Target } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "@/components/shell/AppShell";
import type { NavSection } from "@/components/shell/nav";
import { Avatar } from "@/components/ui/Avatar";
import { SearchInput } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { MenuDivider, MenuItem, MenuLabel, Popover } from "@/components/ui/Popover";
import { logout } from "@/lib/auth";
import { ClientDataProvider } from "@/lib/data/context";
import { workspaces, type Workspace } from "@/lib/mock/client";
import { workspaceData } from "@/lib/mock/clientData";

const UNREAD = 1;

const nav: NavSection[] = [
  {
    items: [
      { label: "Overview", href: "/", icon: Home },
      { label: "Performance marketing", href: "/performance", icon: Megaphone },
      { label: "Campaigns", href: "/campaigns", icon: Target },
      { label: "Website", href: "/website", icon: Globe },
      { label: "SEO", href: "/seo", icon: SearchCheck },
    ],
  },
  {
    items: [{ label: "Messages", href: "/messages", icon: MessageSquare, count: UNREAD }],
  },
];

const pages = [
  { label: "Overview", href: "/", hint: "AI summary, key metrics, account changes" },
  { label: "Facebook", href: "/performance/facebook", hint: "Performance marketing" },
  { label: "Instagram", href: "/performance/instagram", hint: "Performance marketing" },
  { label: "Google Ads", href: "/performance/google-ads", hint: "Performance marketing" },
  { label: "Campaigns", href: "/campaigns", hint: "Every campaign across channels" },
  { label: "Website", href: "/website", hint: "Visitors, top pages, page speed" },
  { label: "SEO", href: "/seo", hint: "Search Console" },
  { label: "Messages", href: "/messages", hint: "Your account team" },
];

/** Client-facing app frame: Arcle top bar with workspace switcher, dashboard nav, page finder (⌘K). */
export function ClientShell({ children }: { children: ReactNode }) {
  const [workspace, setWorkspace] = useState<Workspace>(workspaces[0]);
  const [finderOpen, setFinderOpen] = useState(false);
  const data = useMemo(() => workspaceData(workspace.id), [workspace.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setFinderOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <AppShell
      nav={nav}
      accountName={workspace.name}
      accountInitials={workspace.initials}
      notificationCount={UNREAD}
      searchPlaceholder="Find a page"
      onSearchClick={() => setFinderOpen(true)}
      accountSlot={<WorkspaceSwitcher value={workspace} onChange={setWorkspace} />}
    >
      <ClientDataProvider data={data}>{children}</ClientDataProvider>
      <PageFinder open={finderOpen} onClose={() => setFinderOpen(false)} />
    </AppShell>
  );
}

function WorkspaceSwitcher({ value, onChange }: { value: Workspace; onChange: (w: Workspace) => void }) {
  const [query, setQuery] = useState("");
  const shown = workspaces.filter((w) => w.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Popover
      align="end"
      className="w-72"
      trigger={({ props }) => (
        <button
          type="button"
          {...props}
          aria-label={`Workspace: ${value.name}. Switch workspace`}
          className="flex h-9 items-center gap-2.5 rounded-md pl-1.5 pr-2 text-base font-medium text-fg transition-colors hover:bg-topbar-input"
        >
          <Avatar initials={value.initials} size="sm" square />
          <span className="hidden max-w-40 truncate sm:inline">{value.name}</span>
          <ChevronDown className="-ml-0.5 size-4 text-fg-secondary" />
        </button>
      )}
    >
      {(close) => (
        <>
          <div className="p-1.5">
            <SearchInput
              aria-label="Find a workspace"
              placeholder="Find a workspace…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <MenuLabel>Your workspaces</MenuLabel>
          {shown.map((w) => (
            <MenuItem
              key={w.id}
              selected={w.id === value.id}
              description={w.sources}
              icon={<Avatar initials={w.initials} size="md" square />}
              onSelect={() => {
                onChange(w);
                setQuery("");
                close();
              }}
            >
              {w.name}
            </MenuItem>
          ))}
          {shown.length === 0 && <p className="px-2 py-3 text-base text-fg-secondary">No workspace matches “{query}”.</p>}
          <MenuDivider />
          <MenuItem
            icon={<LogOut className="size-4" />}
            onSelect={() => {
              close();
              void logout();
            }}
          >
            Log out
          </MenuItem>
        </>
      )}
    </Popover>
  );
}

function PageFinder({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const results = pages.filter((p) => !q || p.label.toLowerCase().includes(q) || p.hint.toLowerCase().includes(q));

  const go = (href: string) => {
    router.push(href);
    setQuery("");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Find a page" size="sm">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (results[0]) go(results[0].href);
        }}
      >
        <SearchInput autoFocus aria-label="Page name" placeholder="Overview, Instagram, page speed…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </form>
      <ul className="mt-3 flex flex-col gap-0.5">
        {results.map((p) => (
          <li key={p.href}>
            <button
              type="button"
              onClick={() => go(p.href)}
              className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-surface-hover focus-visible:bg-surface-hover"
            >
              <Search className="size-4 shrink-0 text-fg-secondary" />
              <span className="min-w-0 flex-1">
                <span className="block text-base font-medium text-fg">{p.label}</span>
                <span className="block truncate text-sm text-fg-secondary">{p.hint}</span>
              </span>
            </button>
          </li>
        ))}
        {results.length === 0 && <li className="px-2 py-3 text-base text-fg-secondary">No page matches “{query}”.</li>}
      </ul>
    </Modal>
  );
}
