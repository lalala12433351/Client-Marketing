import type { Metadata } from "next";
import { ClientPreview } from "@/components/admin/ClientPreview";

export const metadata: Metadata = { title: "View as client" };

export default function Page() {
  return <ClientPreview />;
}
