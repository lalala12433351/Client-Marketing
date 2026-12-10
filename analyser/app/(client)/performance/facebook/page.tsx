import type { Metadata } from "next";
import { PerformanceView } from "@/components/client/PerformanceView";

export const metadata: Metadata = { title: "Facebook · Performance marketing" };

export default function Page() {
  return <PerformanceView channel="facebook" />;
}
