"use client";

import { LinkButton } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { Badge } from "@/components/ui/Badge";
import { List, ListItem } from "@/components/ui/List";
import { formatCurrency } from "@/lib/format";
import { formatDate, invoiceStatus, type AdminClient } from "@/lib/mock/admin";
import { invoiceTone } from "./status";

/** Quick look at a client's invoices from their Overview; recording payments lives on the Billing tab. */
export function PaymentHistoryDrawer({ open, onClose, client }: { open: boolean; onClose: () => void; client: AdminClient }) {
  const paid = client.invoices.filter((i) => i.paidOn).reduce((a, i) => a + i.amount, 0);
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Payment history"
      description={`${formatCurrency(client.billing.amount)} ${client.billing.cycle.toLowerCase()} · ${formatCurrency(paid)} paid to date`}
      footer={
        <LinkButton href={`/admin/clients/${client.id}/billing`} onClick={onClose}>
          Open billing
        </LinkButton>
      }
    >
      <List>
        {client.invoices.map((inv) => {
          const s = invoiceStatus(inv);
          return (
            <ListItem
              key={inv.id}
              title={inv.period}
              description={inv.paidOn ? `Paid ${formatDate(inv.paidOn)}` : `Due ${formatDate(inv.due)}`}
              trailing={
                <span className="flex flex-col items-end gap-0.5">
                  <span className="tabular text-base font-semibold">{formatCurrency(inv.amount)}</span>
                  <Badge tone={invoiceTone[s]}>{s}</Badge>
                </span>
              }
            />
          );
        })}
      </List>
    </Drawer>
  );
}
