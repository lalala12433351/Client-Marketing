import type { Metadata } from "next";
import { PerformanceView } from "@/components/client/PerformanceView";

export const metadata: Metadata = { title: "Google Ads" };

export default function Page() {
  return <PerformanceView channel="google" tabs={[]} title="Google Ads" />;
}
