"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import type { AccountChange, ChannelId, Message } from "@/lib/mock/client";
import { connectionMeta, initialClients, TODAY_ISO, type AdminClient, type ClientStatus, type Connection } from "@/lib/mock/admin";

/**
 * Internal-view state: every client workspace and the team's edits to it.
 * Kept in the browser (localStorage) so the prototype's actions stick across reloads.
 * Each action maps to one API call once the backend lands; swap `dispatch` for fetches here.
 */

const KEY = "arcle-admin-v1";

type Action =
  | { type: "load"; clients: AdminClient[] | null }
  | { type: "reset" }
  | { type: "create"; client: AdminClient }
  | { type: "update"; id: string; patch: Partial<Omit<AdminClient, "id" | "edits">> }
  | { type: "status"; id: string; status: ClientStatus }
  | { type: "publishUpdate"; id: string; note: { text: string; next: string }; ai: string[] }
  | { type: "saveChange"; id: string; change: AccountChange; fallback: AccountChange[] }
  | { type: "deleteChange"; id: string; changeId: string; fallback: AccountChange[] }
  | { type: "setTags"; id: string; key: string; tags: string[] }
  | { type: "setBudget"; id: string; channel: ChannelId; total: number }
  | { type: "recordPayment"; id: string; invoiceId: string; paidOn: string }
  | { type: "reply"; id: string; text: string }
  | { type: "setConnection"; id: string; connection: Connection };

function nowLabel() {
  return new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }).toUpperCase();
}

function edit(clients: AdminClient[], id: string, fn: (c: AdminClient) => AdminClient) {
  return clients.map((c) => (c.id === id ? fn(c) : c));
}

function reducer(state: AdminClient[], a: Action): AdminClient[] {
  switch (a.type) {
    case "load":
      return a.clients ?? state;
    case "reset":
      return initialClients;
    case "create":
      return [a.client, ...state];
    case "update":
      return edit(state, a.id, (c) => ({ ...c, ...a.patch }));
    case "status":
      return edit(state, a.id, (c) => ({
        ...c,
        status: a.status,
        pausedOn: a.status === "Paused" ? new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : undefined,
        updated: a.status === "Active" ? "Updated just now" : c.updated,
      }));
    case "publishUpdate":
      return edit(state, a.id, (c) => ({
        ...c,
        edits: { ...c.edits, note: a.note, ai: a.ai, aiUpdated: "Updated just now" },
        messages: [...c.messages, { id: `u-${Date.now()}`, from: "them", time: nowLabel(), text: [a.note.text, a.note.next].filter(Boolean).join(" ") }],
      }));
    case "saveChange":
      return edit(state, a.id, (c) => {
        // The first edit starts from the synced history, so nothing is lost.
        const list = c.edits.changes ?? a.fallback;
        const exists = list.some((x) => x.id === a.change.id);
        const changes = exists ? list.map((x) => (x.id === a.change.id ? a.change : x)) : [a.change, ...list];
        return { ...c, edits: { ...c.edits, changes } };
      });
    case "deleteChange":
      return edit(state, a.id, (c) => ({
        ...c,
        edits: { ...c.edits, changes: (c.edits.changes ?? a.fallback).filter((x) => x.id !== a.changeId) },
      }));
    case "setTags":
      return edit(state, a.id, (c) => ({ ...c, edits: { ...c.edits, tags: { ...c.edits.tags, [a.key]: a.tags } } }));
    case "setBudget":
      return edit(state, a.id, (c) => ({ ...c, edits: { ...c.edits, budgets: { ...c.edits.budgets, [a.channel]: a.total } } }));
    case "recordPayment":
      return edit(state, a.id, (c) => ({
        ...c,
        invoices: c.invoices.map((i) => (i.id === a.invoiceId ? { ...i, paidOn: a.paidOn } : i)),
      }));
    case "reply":
      return edit(state, a.id, (c) => ({
        ...c,
        messages: [...c.messages, { id: `r-${Date.now()}`, from: "them", time: nowLabel(), text: a.text } satisfies Message],
      }));
    case "setConnection":
      return edit(state, a.id, (c) => {
        // Connecting or removing an ad account adds or removes its channel pages.
        const ch = connectionMeta[a.connection.id].channel;
        const channels = !ch
          ? c.profile.channels
          : a.connection.state === "none"
            ? c.profile.channels.filter((x) => x !== ch)
            : c.profile.channels.includes(ch)
              ? c.profile.channels
              : [...c.profile.channels, ch];
        return {
        ...c,
        profile: { ...c.profile, channels },
        connections: c.connections.some((x) => x.id === a.connection.id)
          ? c.connections.map((x) => (x.id === a.connection.id ? a.connection : x))
          : [...c.connections, a.connection],
        };
      });
  }
}

type Store = {
  clients: AdminClient[];
  /** False until saved edits are restored; workspaces created in this browser only exist after that. */
  ready: boolean;
  get: (id: string) => AdminClient | undefined;
  dispatch: (a: Action) => void;
};

const Ctx = createContext<Store | null>(null);

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [{ clients, ready }, dispatch] = useReducer(
    (s: { clients: AdminClient[]; ready: boolean }, a: Action) => ({ clients: reducer(s.clients, a), ready: s.ready || a.type === "load" }),
    { clients: initialClients, ready: false },
  );

  // Restore saved edits after hydration, so server and first client render agree.
  useEffect(() => {
    let saved: AdminClient[] | null = null;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) saved = JSON.parse(raw) as AdminClient[];
    } catch {
      // Private mode or corrupt data: start from the sample data.
    }
    dispatch({ type: "load", clients: saved });
  }, []);

  // Save only once the saved copy has been read, or the first render's sample data would overwrite it.
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(clients));
    } catch {
      // Storage full or blocked: edits last for this visit only.
    }
  }, [clients, ready]);

  const value = useMemo<Store>(() => ({ clients, ready, get: (id) => clients.find((c) => c.id === id), dispatch }), [clients, ready]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAdminStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useAdminStore needs <AdminStoreProvider>");
  return s;
}

export { TODAY_ISO };
