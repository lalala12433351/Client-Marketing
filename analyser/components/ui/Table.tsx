import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** Horizontally scrollable table that sits flush inside a Card. */
export function Table({ className, children, ...rest }: HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="overflow-x-auto">
      <table className={cn("w-full border-collapse text-base", className)} {...rest}>
        {children}
      </table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return <thead className="bg-surface-subdued">{children}</thead>;
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody>{children}</tbody>;
}

export function TR({ className, interactive, ...rest }: HTMLAttributes<HTMLTableRowElement> & { interactive?: boolean }) {
  return (
    <tr
      className={cn("border-b border-border last:border-0 [thead_&]:border-b", interactive && "cursor-pointer hover:bg-surface-hover", className)}
      {...rest}
    />
  );
}

type Align = { numeric?: boolean };

export function TH({ className, numeric, ...rest }: ThHTMLAttributes<HTMLTableCellElement> & Align) {
  return (
    <th
      scope="col"
      className={cn(
        "h-9 whitespace-nowrap px-3 text-sm font-medium text-fg-secondary first:pl-4 last:pr-4 sm:first:pl-5 sm:last:pr-5",
        numeric ? "text-right" : "text-left",
        className,
      )}
      {...rest}
    />
  );
}

export function TD({ className, numeric, ...rest }: TdHTMLAttributes<HTMLTableCellElement> & Align) {
  return (
    <td
      className={cn(
        "h-11 px-3 py-2 align-middle first:pl-4 last:pr-4 sm:first:pl-5 sm:last:pr-5",
        numeric && "tabular whitespace-nowrap text-right",
        className,
      )}
      {...rest}
    />
  );
}

/** Two-line cell: primary label + secondary meta ("Leads · Instant form"). */
export function CellStack({ title, meta, leading }: { title: ReactNode; meta?: ReactNode; leading?: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      {leading}
      <div className="min-w-0">
        <div className="truncate font-medium text-fg">{title}</div>
        {meta && <div className="truncate text-sm text-fg-secondary">{meta}</div>}
      </div>
    </div>
  );
}
