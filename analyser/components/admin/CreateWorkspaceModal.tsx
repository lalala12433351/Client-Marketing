"use client";

import { AtSign, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox, DateInput, Input, PasswordInput, Select } from "@/components/ui/Field";
import { FormSection, Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { TODAY_ISO, useAdminStore } from "@/lib/admin/store";
import { connectionMeta, INDUSTRIES, MANAGERS, type AdminClient, type BillingCycle, type Connection, type ConnectionId } from "@/lib/mock/admin";
import type { ChannelId } from "@/lib/mock/client";
import { ConnectionRow } from "./ConnectionRow";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DOMAIN = /^([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i;
const SOURCES: ConnectionId[] = ["facebook", "leadforms", "instagram", "google", "linkedin", "analytics"];

function strongPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
  const bytes = crypto.getRandomValues(new Uint32Array(14));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

/** "45,000" → 45000. NaN for anything that isn't a plain amount, so "1.5k" or "-500" fail instead of being mangled. */
function parseAmount(value: string) {
  const v = value.replace(/[,\s]/g, "");
  return /^\d+(\.\d{1,2})?$/.test(v) ? Number(v) : NaN;
}

/** "https://www.mirai.in/" → "mirai.in" */
function cleanSite(value: string) {
  return value.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "");
}

function slug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "client";
}

type Form = {
  name: string;
  industry: string;
  createdAt: string;
  manager: string;
  email: string;
  phone: string;
  site: string;
  loginId: string;
  password: string;
  generate: boolean;
  invite: boolean;
  connections: Connection[];
  amount: string;
  cycle: BillingCycle;
  firstDue: string;
};

function initialForm(c?: AdminClient): Form {
  if (c) {
    return {
      name: c.name,
      industry: c.industry,
      createdAt: c.createdAt,
      manager: c.manager,
      email: c.contact.email,
      phone: c.contact.phone,
      site: c.site,
      loginId: c.login.id,
      password: "",
      generate: false,
      invite: false,
      connections: SOURCES.map((id) => c.connections.find((x) => x.id === id) ?? { id, state: "none" }),
      amount: String(c.billing.amount),
      cycle: c.billing.cycle,
      firstDue: c.invoices.find((i) => !i.paidOn)?.due ?? TODAY_ISO,
    };
  }
  return {
    name: "",
    industry: INDUSTRIES[0],
    createdAt: TODAY_ISO,
    manager: MANAGERS[0],
    email: "",
    phone: "",
    site: "",
    loginId: "",
    password: strongPassword(),
    generate: true,
    invite: true,
    connections: SOURCES.map((id) => ({ id, state: "none" as const })),
    amount: "",
    cycle: "Monthly",
    firstDue: TODAY_ISO,
  };
}

type Errors = Partial<Record<"name" | "email" | "phone" | "site" | "createdAt" | "loginId" | "password" | "amount" | "firstDue", string>>;

/**
 * Sets up a client workspace in one go: details, the client's login, ad accounts and billing.
 * Pass `client` to edit an existing workspace (no password; that's reset separately).
 */
export function CreateWorkspaceModal({ open, onClose, client }: { open: boolean; onClose: () => void; client?: AdminClient }) {
  const { clients, dispatch } = useAdminStore();
  const toast = useToast();
  const router = useRouter();
  const editing = !!client;
  const [f, setF] = useState<Form>(() => initialForm(client));
  const [errors, setErrors] = useState<Errors>({});
  const formRef = useRef<HTMLFormElement>(null);
  const [touchedLogin, setTouchedLogin] = useState(editing);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((x) => ({ ...x, [k]: v }));
    // Editing a field clears its error; the rest stay until the next submit.
    setErrors((e) => (k in e ? { ...e, [k]: undefined } : e));
  };

  const close = () => {
    onClose();
    setF(initialForm(client));
    setErrors({});
    setTouchedLogin(editing);
  };

  const validate = (): Errors => {
    const e: Errors = {};
    const others = clients.filter((c) => c.id !== client?.id);
    const name = f.name.trim();
    if (!name) e.name = "Enter the workspace name";
    else if (others.some((c) => c.name.trim().toLowerCase() === name.toLowerCase())) e.name = "A workspace with this name exists";

    const email = f.email.trim();
    if (!email) e.email = "Enter the client’s email";
    else if (!EMAIL.test(email)) e.email = "Enter an email like name@company.com";

    const phone = f.phone.trim();
    if (phone && !/^\+?\d{7,15}$/.test(phone.replace(/[\s()-]/g, ""))) e.phone = "Enter a phone number like +91 98765 43210";

    if (f.site.trim() && !DOMAIN.test(cleanSite(f.site))) e.site = "Enter a website like mirai.in";
    if (!f.createdAt) e.createdAt = "Pick a date";

    const loginId = f.loginId.trim().toLowerCase();
    if (!loginId) e.loginId = "Enter a login ID";
    else if (!EMAIL.test(loginId)) e.loginId = "Use the client’s email as the login ID";
    // @arcle.in addresses sign in to the internal view, not a client workspace.
    else if (loginId.endsWith("@arcle.in")) e.loginId = "Arcle team emails can’t be client logins";
    else if (others.some((c) => c.login.id.trim().toLowerCase() === loginId)) e.loginId = "Another workspace already uses this login";

    if (!editing) {
      if (!f.password.trim()) e.password = "Enter a password";
      else if (f.password.length < 8) e.password = "At least 8 characters";
      if (!f.firstDue) e.firstDue = "Pick a date";
    }

    const amount = parseAmount(f.amount);
    if (!f.amount.trim()) e.amount = "Enter the amount payable";
    else if (!(amount > 0)) e.amount = "Enter an amount like 45,000";
    return e;
  };

  const submit = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      // The first error may be sections below the fold; take the user to it.
      requestAnimationFrame(() => {
        const first = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
        first?.scrollIntoView({ block: "center", behavior: "smooth" });
        first?.focus({ preventScroll: true });
      });
      return;
    }

    const amount = parseAmount(f.amount);
    const channels = f.connections
      .filter((c) => c.state === "connected" && connectionMeta[c.id].channel)
      .map((c) => connectionMeta[c.id].channel as ChannelId);
    const firstName = f.email.split("@")[0].split(/[._-]/)[0];
    const contact = { firstName: firstName.charAt(0).toUpperCase() + firstName.slice(1), email: f.email.trim(), phone: f.phone.trim() };
    const connections = f.connections.filter((c) => c.state !== "none" || client?.connections.some((x) => x.id === c.id));

    if (client) {
      dispatch({
        type: "update",
        id: client.id,
        patch: {
          name: f.name.trim(),
          industry: f.industry,
          manager: f.manager,
          site: cleanSite(f.site) || client.site,
          createdAt: f.createdAt,
          contact,
          login: { ...client.login, id: f.loginId.trim().toLowerCase() },
          connections,
          billing: { amount, cycle: f.cycle },
        },
      });
      toast(`Saved ${f.name.trim()}`);
      onClose();
      return;
    }

    let id = slug(f.name);
    while (clients.some((c) => c.id === id)) id += "-2";
    const created: AdminClient = {
      id,
      name: f.name.trim(),
      industry: f.industry,
      site: cleanSite(f.site) || `${id}.in`,
      manager: f.manager,
      status: "Active",
      createdAt: f.createdAt,
      contact,
      login: { id: f.loginId.trim().toLowerCase(), invited: f.invite },
      connections,
      billing: { amount, cycle: f.cycle },
      invoices: [{ id: `${id}-1`, period: "First invoice", amount, due: f.firstDue }],
      // Sample numbers until the first sync; a real workspace starts empty.
      profile: { scale: 0.25, seed: 1000 + clients.length * 50, channels, leadsDelta: 0, cplDelta: 0 },
      updated: "Created just now",
      messages: [],
      edits: { changes: [] },
    };
    dispatch({ type: "create", client: created });
    toast(f.invite ? `Created ${created.name} and emailed login details to ${f.loginId.trim()}` : `Created ${created.name}`);
    close();
    router.push(`/admin/clients/${id}`);
  };

  return (
    <Modal
      open={open}
      onClose={close}
      size="lg"
      title={editing ? "Edit workspace" : "Create workspace"}
      description={editing ? undefined : "Set up a new client workspace, their login, connected accounts and billing."}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <span className="caption">{editing ? "Changes show on the client’s dashboard right away." : "You can edit these later in workspace settings."}</span>
          <span className="flex gap-2">
            <Button onClick={close}>Cancel</Button>
            <Button variant="primary" onClick={submit}>
              {editing ? "Save changes" : "Create workspace"}
            </Button>
          </span>
        </div>
      }
    >
      <form
        ref={formRef}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <FormSection title="Workspace details">
          <Input label="Workspace name" value={f.name} onChange={(e) => set("name", e.target.value)} error={errors.name} autoFocus placeholder="Mirai" />
          <Select label="Industry" value={f.industry} onChange={(e) => set("industry", e.target.value)} options={INDUSTRIES.map((i) => ({ value: i, label: i }))} />
          <Select label="Account manager" value={f.manager} onChange={(e) => set("manager", e.target.value)} options={MANAGERS.map((m) => ({ value: m, label: m }))} />
          <DateInput label="Creation date" value={f.createdAt} onChange={(e) => set("createdAt", e.target.value)} error={errors.createdAt} />
          <Input
            label="Client contact email"
            type="email"
            value={f.email}
            onChange={(e) => {
              set("email", e.target.value);
              if (!touchedLogin) set("loginId", e.target.value);
            }}
            error={errors.email}
            placeholder="priya@mirai.in"
          />
          <Input label="Phone" type="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} error={errors.phone} placeholder="+91 98765 43210" />
          <Input label="Website" value={f.site} onChange={(e) => set("site", e.target.value)} error={errors.site} placeholder="miraiskin.in" wrapperClassName="sm:col-span-2" />
        </FormSection>

        <FormSection title="Client login" description="The client signs in to Arcle with these details.">
          <Input
            label="Login ID"
            prefix={<AtSign className="size-4" />}
            value={f.loginId}
            onChange={(e) => {
              setTouchedLogin(true);
              set("loginId", e.target.value);
            }}
            error={errors.loginId}
            autoComplete="off"
          />
          {editing ? (
            <div className="flex flex-col gap-1">
              <span className="text-base font-medium text-fg">Password</span>
              <p className="caption">Reset it from workspace settings; the client gets an email to choose a new one.</p>
            </div>
          ) : (
            <PasswordInput
              label="Password"
              value={f.password}
              readOnly={f.generate}
              onChange={(e) => set("password", e.target.value)}
              error={errors.password}
              help="At least 8 characters. The client can change it after first login."
            />
          )}
          {!editing && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:col-span-2">
              <Checkbox
                label="Generate a strong password"
                checked={f.generate}
                onChange={(e) => {
                  set("generate", e.target.checked);
                  set("password", e.target.checked ? strongPassword() : "");
                }}
              />
              {f.generate && (
                <Button variant="plain" size="sm" icon={<RefreshCw className="size-3.5" />} onClick={() => set("password", strongPassword())}>
                  New password
                </Button>
              )}
              <Checkbox label="Email login details to the client" checked={f.invite} onChange={(e) => set("invite", e.target.checked)} />
            </div>
          )}
        </FormSection>

        <FormSection title="Connect accounts" description="Link the ad accounts and lead forms this workspace reports on.">
          <ul className="flex flex-col gap-2 sm:col-span-2">
            {f.connections.map((c) => (
              <ConnectionRow
                key={c.id}
                connection={c}
                onChange={(next) => set("connections", f.connections.map((x) => (x.id === next.id ? next : x)))}
              />
            ))}
          </ul>
        </FormSection>

        <FormSection title="Billing">
          <Input
            label="Amount payable"
            prefix="₹"
            inputMode="numeric"
            value={f.amount}
            onChange={(e) => set("amount", e.target.value)}
            error={errors.amount}
            placeholder="45,000"
          />
          <Select
            label="Billing cycle"
            value={f.cycle}
            onChange={(e) => set("cycle", e.target.value as BillingCycle)}
            options={[
              { value: "Monthly", label: "Monthly" },
              { value: "Quarterly", label: "Quarterly" },
            ]}
          />
          {!editing && <DateInput label="First due date" value={f.firstDue} onChange={(e) => set("firstDue", e.target.value)} error={errors.firstDue} />}
        </FormSection>
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}
