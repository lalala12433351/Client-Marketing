import type { Metadata } from "next";
import { BillingView } from "@/components/admin/BillingView";

export const metadata: Metadata = { title: "Billing" };

export default function Page() {
  return <BillingView />;
}
