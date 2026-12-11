"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { AccountChange, ChannelId } from "@/lib/mock/client";
import { bloomData, type ClientData } from "@/lib/mock/clientData";

const DataCtx = createContext<ClientData>(bloomData);

/** The workspace whose dashboard is on screen. The client app and the internal view both provide it. */
export function ClientDataProvider({ data, children }: { data: ClientData; children: ReactNode }) {
  return <DataCtx.Provider value={data}>{children}</DataCtx.Provider>;
}

export function useClientData() {
  return useContext(DataCtx);
}

/**
 * Write actions the Arcle team has on a client's dashboard. Absent in the client app, so the same
 * views render read-only there.
 */
export type AdminActions = {
  clientId: string;
  /** Every tag in use for this client, for the tag editor. */
  allTags: string[];
  openSendUpdate: () => void;
  openPaymentHistory: () => void;
  openChange: (change?: AccountChange) => void;
  deleteChange: (id: string) => void;
  setAdTags: (channel: ChannelId, ad: string, tags: string[]) => void;
  setBudget: (channel: ChannelId, total: number) => void;
  /** Where the client's channel pages live, e.g. `/admin/clients/mirai/facebook`. */
  channelHref: (channel: ChannelId) => string;
  inboxHref: string;
};

const AdminCtx = createContext<AdminActions | null>(null);

export function AdminActionsProvider({ value, children }: { value: AdminActions; children: ReactNode }) {
  return <AdminCtx.Provider value={value}>{children}</AdminCtx.Provider>;
}

export function useAdminActions() {
  return useContext(AdminCtx);
}

/** Renders its children as the client sees them: no team actions, even inside the internal view. */
export function ReadOnly({ children }: { children: ReactNode }) {
  return <AdminCtx.Provider value={null}>{children}</AdminCtx.Provider>;
}
