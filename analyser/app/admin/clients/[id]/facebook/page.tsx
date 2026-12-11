import type { Metadata } from "next";
import { PerformanceView } from "@/components/client/PerformanceView";

export const metadata: Metadata = { title: "Meta ads" };

export default function Page() {
  return <PerformanceView channel="facebook" tabs={["facebook", "instagram"]} title="Meta ads" />;
}
