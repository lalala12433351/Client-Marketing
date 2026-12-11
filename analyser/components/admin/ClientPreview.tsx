"use client";

import { Eye } from "lucide-react";
import { useState } from "react";
import { CampaignsView } from "@/components/client/CampaignsView";
import { OverviewView } from "@/components/client/OverviewView";
import { PerformanceView } from "@/components/client/PerformanceView";
import { WebsiteView } from "@/components/client/WebsiteView";
import { Banner } from "@/components/ui/Feedback";
import { SegmentedControl } from "@/components/ui/Tabs";
import { ReadOnly, useClientData } from "@/lib/data/context";
import type { ChannelId } from "@/lib/mock/client";
import { useWorkspaceClient } from "./useWorkspaceClient";

/** The client's own dashboard, read-only, to check what they see before or after an update. */
export function ClientPreview() {
  const client = useWorkspaceClient();
  const { channels } = useClientData();
  const ids = Object.keys(channels) as ChannelId[];
  const [view, setView] = useState("overview");

  const items = [
    { id: "overview", label: "Overview" },
    ...ids.map((id) => ({ id, label: channels[id]!.name })),
    { id: "campaigns", label: "Campaigns" },
    { id: "website", label: "Website" },
  ];

  return (
    <>
      <div className="mx-auto max-w-page px-4 pt-6 sm:px-6 sm:pt-8">
        <Banner tone="info" icon={<Eye className="size-5" />} title={`Viewing as ${client.contact.firstName} at ${client.name}`}>
          This is their dashboard as they see it. Team actions are hidden.
        </Banner>
        <SegmentedControl className="mt-4" label="Client page" value={view} onChange={setView} items={items} />
      </div>
      <ReadOnly>
        {view === "overview" && <OverviewView />}
        {ids.includes(view as ChannelId) && <PerformanceView key={view} channel={view as ChannelId} tabs={[]} />}
        {view === "campaigns" && <CampaignsView />}
        {view === "website" && <WebsiteView />}
      </ReadOnly>
    </>
  );
}
