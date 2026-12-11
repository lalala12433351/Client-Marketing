"use client";

import { ChevronDown, Inbox, LogOut, RotateCcw, Search, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AppShell } from "@/components/shell/AppShell";
import type { NavSection } from "@/components/shell/nav";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { MenuDivider, MenuItem, Popover } from "@/components/ui/Popover";
import { ToastProvider } from "@/components/ui/Toast";
import { AdminStoreProvider, useAdminStore } from "@/lib/admin/store";
import { logout } from "@/lib/auth";
import { ADMIN_USER, initials, unreadCount } from "@/lib/mock/admin";

/** Internal (Arcle team) app frame: client list and inbox in the sidebar, client finder on ⌘K. */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <AdminStoreProvider>
      <ToastProvider>
        <Frame>{children}</Frame>
      </ToastProvider>
    </AdminStoreProvider>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const { clients } = useAdminStore();
  const [finderOpen, setFinderOpen] = useState(false);
  const unread = clients.reduce((a, c) => a + unreadCount(c), 0);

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

  const nav: NavSection[] = [
    {
      items: [
        { label: "Clients", href: "/admin", icon: Users, match: ["/admin/clients"] },
        { label: "Inbox", href: "/admin/inbox", icon: Inbox, count: unread },
      ],
    },
  ];

  return (
    <AppShell
      nav={nav}
      homeHref="/admin"
      accountName={ADMIN_USER.name}
      accountInitials={ADMIN_USER.initials}
      notificationCount={unread}
      searchPlaceholder="Find a client"
      onSearchClick={() => setFinderOpen(true)}
      accountSlot={<UserMenu />}
    >
      {children}
      <ClientFinder open={finderOpen} onClose={() => setFinderOpen(false)} />
    </AppShell>
  );
}

function UserMenu() {
  const { dispatch } = useAdminStore();
  return (
    <Popover
      align="end"
      className="w-60"
      trigger={({ props }) => (
        <button
          type="button"
          {...props}
          aria-label={`${ADMIN_USER.name}, account menu`}
          className="flex h-9 items-center gap-2 rounded-md pl-1.5 pr-2 text-left transition-colors hover:bg-topbar-input"
        >
          <Avatar initials={ADMIN_USER.initials} size="sm" />
          <span className="hidden leading-tight sm:block">
            <span className="block text-sm font-semibold text-fg">{ADMIN_USER.name}</span>
            <span className="block text-xs text-fg-secondary">{ADMIN_USER.role}</span>
          </span>
          <ChevronDown className="size-4 text-fg-secondary" />
        </button>
      )}
    >
      {(close) => (
        <>
          <MenuItem
            icon={<RotateCcw className="size-4" />}
            description="Undo every change made in this browser"
            onSelect={() => {
              close();
              dispatch({ type: "reset" });
            }}
          >
            Reset sample data
          </MenuItem>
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

function ClientFinder({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { clients } = useAdminStore();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const results = clients.filter((c) => !q || `${c.name} ${c.industry} ${c.manager}`.toLowerCase().includes(q));

  const go = (id: string) => {
    router.push(`/admin/clients/${id}`);
    setQuery("");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Find a client" size="sm">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (results[0]) go(results[0].id);
        }}
      >
        <SearchInput autoFocus aria-label="Client name" placeholder="Name, industry or manager" value={query} onChange={(e) => setQuery(e.target.value)} />
      </form>
      <ul className="mt-3 flex flex-col gap-0.5">
        {results.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => go(c.id)}
              className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-surface-hover focus-visible:bg-surface-hover"
            >
              <Avatar initials={initials(c.name)} size="md" square />
              <span className="min-w-0 flex-1">
                <span className="block text-base font-medium text-fg">{c.name}</span>
                <span className="block truncate text-sm text-fg-secondary">
                  {c.industry} · {c.manager}
                </span>
              </span>
              {c.status !== "Active" && <Badge>{c.status}</Badge>}
            </button>
          </li>
        ))}
        {results.length === 0 && (
          <li className="flex items-center gap-2 px-2 py-3 text-base text-fg-secondary">
            <Search className="size-4" /> No client matches “{query}”.
          </li>
        )}
      </ul>
    </Modal>
  );
}
