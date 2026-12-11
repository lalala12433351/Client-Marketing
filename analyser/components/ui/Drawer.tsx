"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Side panel from the right, for detail that sits beside the page (payment history, a record's log).
 * Built on the native <dialog> like Modal: focus trap, Escape to close, inert background.
 */
export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={cn(
        "fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-dvh w-full max-w-md bg-surface p-0 text-fg shadow-modal backdrop:bg-overlay backdrop:animate-fade-in open:flex open:animate-slide-in-right open:flex-col",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
        <div className="min-w-0">
          <h2 className="heading-card">{title}</h2>
          {description && <p className="caption mt-0.5">{description}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="-mr-1.5 grid size-8 shrink-0 place-items-center rounded-md text-fg-secondary hover:bg-surface-hover hover:text-fg"
          aria-label="Close"
        >
          <X className="size-5" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-border px-5 py-3">{footer}</div>}
    </dialog>
  );
}
