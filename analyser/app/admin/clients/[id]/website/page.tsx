import type { Metadata } from "next";
import { WebsiteView } from "@/components/client/WebsiteView";

export const metadata: Metadata = { title: "Website" };

export default function Page() {
  return <WebsiteView />;
}
