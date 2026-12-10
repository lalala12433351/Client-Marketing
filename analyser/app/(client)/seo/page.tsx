import { SearchCheck } from "lucide-react";
import type { Metadata } from "next";
import { Page } from "@/components/shell/AppShell";
import { LinkButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/Feedback";

export const metadata: Metadata = { title: "SEO" };

export default function SeoPage() {
  return (
    <Page title="SEO" subtitle="How people find you on Google without ads.">
      <Card>
        <EmptyState
          icon={SearchCheck}
          title="Search Console isn’t connected yet"
          description="Once your account team connects Google Search Console, you’ll see the searches you show up for, your position and clicks here."
          action={<LinkButton href="/messages">Ask your account team</LinkButton>}
        />
      </Card>
    </Page>
  );
}
