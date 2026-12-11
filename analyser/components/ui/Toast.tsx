"use client";

import { CheckCircle2, X } from "lucide-react";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

type ToastItem = { id: number; message: ReactNode };

const Ctx = createContext<(message: ReactNode) => void>(() => {});

/** Short confirmation after an action ("Update sent to Mirai"). Bottom centre, gone after 4 seconds. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const dismiss = useCallback((id: number) => setItems((all) => all.filter((t) => t.id !== id)), []);
  const show = useCallback(
    (message: ReactNode) => {
      const id = Date.now() + Math.random();
      setItems((all) => [...all.slice(-2), { id, message }]);
      setTimeout(() => dismiss(id), 4000);
    },
    [dismiss],
  );

  return (
    <Ctx.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4">
        {items.map((t) => (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto flex max-w-md animate-pop-in items-center gap-2.5 rounded-lg bg-tooltip py-2.5 pl-3.5 pr-2 text-base text-fg-inverse shadow-popover"
          >
            <CheckCircle2 className="size-4 shrink-0" />
            <span className="min-w-0 flex-1">{t.message}</span>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss"
              className="grid size-6 place-items-center rounded-md text-fg-inverse-secondary hover:text-fg-inverse"
            >
              <X className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

/** Returns `toast(message)`. Without a provider it does nothing, so components stay usable anywhere. */
export function useToast() {
  return useContext(Ctx);
}
