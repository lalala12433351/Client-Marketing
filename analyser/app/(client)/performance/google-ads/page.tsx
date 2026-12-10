import type { Metadata } from "next";
import { PerformanceView } from "@/components/client/PerformanceView";

export const metadata: Metadata = { title: "Google Ads · Performance marketing" };

export default function Page() {
  return <PerformanceView channel="google" />;
}
