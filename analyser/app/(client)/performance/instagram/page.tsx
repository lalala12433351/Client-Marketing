import type { Metadata } from "next";
import { PerformanceView } from "@/components/client/PerformanceView";

export const metadata: Metadata = { title: "Instagram · Performance marketing" };

export default function Page() {
  return <PerformanceView channel="instagram" />;
}
