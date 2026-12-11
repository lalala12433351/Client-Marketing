"use client";

import { useAdminStore } from "@/lib/admin/store";
import { useAdminActions } from "@/lib/data/context";

/** The client whose workspace is open. Only valid inside `ClientWorkspace`, which renders once it exists. */
export function useWorkspaceClient() {
  const actions = useAdminActions();
  const { get } = useAdminStore();
  const client = actions ? get(actions.clientId) : undefined;
  if (!client) throw new Error("useWorkspaceClient must be used inside ClientWorkspace");
  return client;
}
