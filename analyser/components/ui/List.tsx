import { Check, Download, FileText } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Rows that sit flush inside a Card, separated by hairlines. */
export function List({ className, children }: { className?: string; children: ReactNode }) {
  return <ul className={cn("divide-y divide-border", className)}>{children}</ul>;
}

/**
 * One row of a List: title, optional description and trailing content.
 * With `onSelect` it becomes a toggle button; `selected` tints it and shows a check, and `children`
 * render underneath as the expanded panel (a form, a preview).
 */
export function ListItem({
  title,
  description,
  trailing,
  selected,
  onSelect,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  trailing?: ReactNode;
  selected?: boolean;
  onSelect?: () => void;
  children?: ReactNode;
}) {
  const body = (
    <>
      <span className="min-w-0 flex-1">
        <span className="heading-sub block">{title}</span>
        {description && <span className="caption mt-0.5 block">{description}</span>}
      </span>
      {trailing}
      {selected && <Check className="mt-0.5 size-4 shrink-0 text-fg" strokeWidth={2.5} />}
    </>
  );
  const row = "flex w-full items-start gap-3 px-4 py-3 text-left sm:px-5";

  return (
    <li>
      {onSelect ? (
        <button
          type="button"
          aria-pressed={selected}
          onClick={onSelect}
          className={cn(row, "transition-colors", selected ? "bg-surface-subdued" : "hover:bg-surface-hover")}
        >
          {body}
        </button>
      ) : (
        <div className={row}>{body}</div>
      )}
      {selected && children && <div className="flex flex-col gap-3 bg-surface-subdued px-4 pb-4 sm:px-5">{children}</div>}
    </li>
  );
}

/** Downloadable file in a message or card: name, size/type, download affordance. */
export function FileLink({ name, meta, href = "#" }: { name: ReactNode; meta?: ReactNode; href?: string }) {
  return (
    <a
      href={href}
      className="flex items-center gap-3 rounded-md border border-border px-3 py-2 transition-colors hover:bg-surface-hover"
    >
      <FileText className="size-5 shrink-0 text-fg-secondary" strokeWidth={1.5} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-fg">{name}</span>
        {meta && <span className="caption block">{meta}</span>}
      </span>
      <Download className="size-4 shrink-0 text-fg-secondary" />
    </a>
  );
}
