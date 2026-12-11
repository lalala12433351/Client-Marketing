import { Suspense, type ReactNode } from "react";
import { ClientWorkspace, WorkspaceSkeleton } from "@/components/admin/ClientWorkspace";

type Params = Promise<{ id: string }>;

/** The client id comes from the URL, so it is read behind a boundary: switching clients shows the skeleton at once. */
export default function ClientLayout({ children, params }: { children: ReactNode; params: Params }) {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <Workspace params={params}>{children}</Workspace>
    </Suspense>
  );
}

async function Workspace({ children, params }: { children: ReactNode; params: Params }) {
  const { id } = await params;
  return <ClientWorkspace id={id}>{children}</ClientWorkspace>;
}
