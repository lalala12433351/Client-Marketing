"use client";

import { Download, FileSpreadsheet } from "lucide-react";
import { useState, type ReactNode } from "react";
import { DateRangePicker, resolvePreset, type DateRange, type RangePreset } from "@/components/data/DateRangePicker";
import { Badge, type Tone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tooltip } from "@/components/ui/Tooltip";
import { DATA_TODAY, type Status } from "@/lib/mock/client";

/** Period picker used in every client page header. Defaults to the last 30 days. */
export function PeriodPicker() {
  const [preset, setPreset] = useState<RangePreset>("last30");
  const [range, setRange] = useState<DateRange>(() => resolvePreset("last30", DATA_TODAY));
  return (
    <DateRangePicker
      value={range}
      preset={preset}
      today={DATA_TODAY}
      showComparison={false}
      onChange={(r, p) => {
        setRange(r);
        setPreset(p);
      }}
    />
  );
}

export function DownloadReportButton() {
  return (
    <Tooltip content="Download report">
      <Button variant="tertiary" iconOnly aria-label="Download report" icon={<Download className="size-[18px]" />} onClick={() => window.print()} />
    </Tooltip>
  );
}

/** Downloads rows as a CSV file that opens in Excel. */
export function ExportButton({ filename, rows }: { filename: string; rows: (string | number)[][] }) {
  const onClick = () => {
    const csv = rows
      .map((r) => r.map((v) => (typeof v === "string" && /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: filename });
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <Tooltip content="Export to Excel">
      <Button variant="tertiary" iconOnly aria-label="Export to Excel" icon={<FileSpreadsheet className="size-[18px]" />} onClick={onClick} />
    </Tooltip>
  );
}

const statusTone: Record<Status, Tone> = { Active: "success", Learning: "warning", Paused: "neutral" };

export function StatusBadge({ status }: { status: Status }) {
  return <Badge tone={statusTone[status]}>{status}</Badge>;
}

/** Small label/value pair for rows of secondary stats. */
export function Stat({ label, value, className }: { label: ReactNode; value: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <div className="text-sm text-fg-secondary">{label}</div>
      <div className="tabular mt-0.5 text-lg font-semibold text-fg">{value}</div>
    </div>
  );
}
