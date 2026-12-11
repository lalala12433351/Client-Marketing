import type { Tone } from "@/components/ui/Badge";
import type { AdminClient, ConnectionState, InvoiceStatus } from "@/lib/mock/admin";

/** A client's status as shown on cards and the client header. Problems outrank "Active". */
export function clientStatus(c: AdminClient, reasons: number): { label: string; tone: Tone } {
  if (c.status === "Archived") return { label: "Archived", tone: "neutral" };
  if (c.status === "Paused") return { label: "Inactive", tone: "neutral" };
  return reasons ? { label: "Needs attention", tone: "critical" } : { label: "Active", tone: "success" };
}

export const connectionBadge: Record<ConnectionState, { label: string; tone: Tone }> = {
  connected: { label: "Connected", tone: "success" },
  reauth: { label: "Needs reconnecting", tone: "warning" },
  error: { label: "Sync failed", tone: "critical" },
  none: { label: "Not connected", tone: "neutral" },
};

export const invoiceTone: Record<InvoiceStatus, Tone> = { Paid: "success", Due: "neutral", Overdue: "critical" };
