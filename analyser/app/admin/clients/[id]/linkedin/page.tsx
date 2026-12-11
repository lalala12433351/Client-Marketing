import type { Metadata } from "next";
import { PerformanceView } from "@/components/client/PerformanceView";

export const metadata: Metadata = { title: "LinkedIn Ads" };

export default function Page() {
  return <PerformanceView channel="linkedin" tabs={[]} title="LinkedIn Ads" />;
}
