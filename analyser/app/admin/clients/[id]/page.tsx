import type { Metadata } from "next";
import { OverviewView } from "@/components/client/OverviewView";

export const metadata: Metadata = { title: "Client overview" };

export default function Page() {
  return <OverviewView />;
}
