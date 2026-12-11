import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

/**
 * The internal view is signed-in only and reads the URL (client id, selected thread) throughout,
 * so it renders at request time behind one boundary instead of prerendering a shell.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
