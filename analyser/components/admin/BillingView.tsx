"use client";

import { useState } from "react";
import { KpiCard } from "@/components/data/KpiCard";
import { Page } from "@/components/shell/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardFooter, CardHeader, CardSection } from "@/components/ui/Card";
import { DateInput, Input, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { TODAY_ISO, useAdminStore } from "@/lib/admin/store";
import { formatCurrency } from "@/lib/format";
import { formatDate, invoiceStatus, type BillingCycle, type Invoice } from "@/lib/mock/admin";
import { invoiceTone } from "./status";
import { useWorkspaceClient } from "./useWorkspaceClient";

/** What the client pays Arcle: fee, invoices and payments. Overdue invoices flag the client on the list. */
export function BillingView() {
  const client = useWorkspaceClient();
  const { dispatch } = useAdminStore();
  const toast = useToast();
  const [paying, setPaying] = useState<Invoice | null>(null);
  const [amount, setAmount] = useState(String(client.billing.amount));
  const [cycle, setCycle] = useState<BillingCycle>(client.billing.cycle);

  const paid = client.invoices.filter((i) => i.paidOn).reduce((a, i) => a + i.amount, 0);
  const open = client.invoices.filter((i) => !i.paidOn);
  const overdue = open.filter((i) => invoiceStatus(i) === "Overdue");
  const outstanding = open.reduce((a, i) => a + i.amount, 0);
  const nextDue = [...open].sort((a, b) => a.due.localeCompare(b.due))[0];
  const amountN = Number(amount.replace(/[^\d]/g, ""));
  const dirty = amountN !== client.billing.amount || cycle !== client.billing.cycle;

  return (
    <Page title="Billing" description={`${formatCurrency(client.billing.amount)} ${client.billing.cycle.toLowerCase()} · client since ${formatDate(client.createdAt)}`}>
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Paid to date" value={formatCurrency(paid)} caption={`${client.invoices.length - open.length} ${client.invoices.length - open.length === 1 ? "invoice" : "invoices"} paid`} />
        <KpiCard
          label="Outstanding"
          value={<span className={overdue.length ? "text-critical" : undefined}>{formatCurrency(outstanding)}</span>}
          caption={overdue.length ? `${overdue.length} overdue` : open.length ? "Nothing overdue" : "All paid"}
        />
        <KpiCard label="Next due" value={nextDue ? formatDate(nextDue.due, { day: "numeric", month: "short" }) : "—"} caption={nextDue ? `${nextDue.period} · ${formatCurrency(nextDue.amount)}` : "No open invoices"} />
      </div>

      <Card>
        <CardHeader divider title="Invoices" />
        <Table>
          <THead>
            <TR>
              <TH>Period</TH>
              <TH numeric>Amount</TH>
              <TH>Due</TH>
              <TH>Status</TH>
              <TH>Paid on</TH>
              <TH className="w-36" />
            </TR>
          </THead>
          <TBody>
            {client.invoices.map((inv) => {
              const s = invoiceStatus(inv);
              return (
                <TR key={inv.id}>
                  <TD className="font-medium">{inv.period}</TD>
                  <TD numeric>{formatCurrency(inv.amount)}</TD>
                  <TD className="tabular">{formatDate(inv.due)}</TD>
                  <TD>
                    <Badge tone={invoiceTone[s]}>{s}</Badge>
                  </TD>
                  <TD className="tabular text-fg-secondary">{inv.paidOn ? formatDate(inv.paidOn) : "—"}</TD>
                  <TD numeric>
                    {!inv.paidOn && (
                      <Button size="sm" onClick={() => setPaying(inv)}>
                        Record payment
                      </Button>
                    )}
                  </TD>
                </TR>
              );
            })}
          </TBody>
        </Table>
        <CardFooter>Invoices are raised on the due date of each cycle. Payments are recorded by the team.</CardFooter>
      </Card>

      <Card>
        <CardHeader divider title="Plan" description="Changes apply from the next invoice." />
        <CardSection className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
          <Input
            label="Amount payable"
            prefix="₹"
            inputMode="numeric"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            error={!amountN ? "Enter the fee" : undefined}
          />
          <Select
            label="Billing cycle"
            value={cycle}
            onChange={(e) => setCycle(e.target.value as BillingCycle)}
            options={[
              { value: "Monthly", label: "Monthly" },
              { value: "Quarterly", label: "Quarterly" },
            ]}
          />
          <Button
            variant="primary"
            disabled={!dirty || !amountN}
            onClick={() => {
              dispatch({ type: "update", id: client.id, patch: { billing: { amount: amountN, cycle } } });
              toast("Billing plan saved");
            }}
          >
            Save plan
          </Button>
        </CardSection>
      </Card>

      {paying && (
        <RecordPaymentModal
          invoice={paying}
          onClose={() => setPaying(null)}
          onSave={(paidOn) => {
            dispatch({ type: "recordPayment", id: client.id, invoiceId: paying.id, paidOn });
            toast(`Recorded ${formatCurrency(paying.amount)} for ${paying.period}`);
            setPaying(null);
          }}
        />
      )}
    </Page>
  );
}

function RecordPaymentModal({ invoice, onClose, onSave }: { invoice: Invoice; onClose: () => void; onSave: (paidOn: string) => void }) {
  const [date, setDate] = useState(TODAY_ISO);
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title="Record payment"
      description={`${invoice.period} · ${formatCurrency(invoice.amount)}`}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={() => onSave(date)}>
            Mark as paid
          </Button>
        </>
      }
    >
      <DateInput label="Paid on" value={date} max={TODAY_ISO} onChange={(e) => setDate(e.target.value || TODAY_ISO)} />
    </Modal>
  );
}
