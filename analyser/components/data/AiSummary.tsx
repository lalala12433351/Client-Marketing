import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Card, CardHeader } from "@/components/ui/Card";

export type AiInsight = { kind: "win" | "watch" | "next"; title: string; text: string; metric: string; href?: string };

/**
 * Plain-language read of the period, laid out like a Shopify admin card:
 * a heading, one sentence, then a resource list where each row opens the page with the detail.
 */
export function AiSummary({
  headline,
  insights,
  generated,
  askHref,
}: {
  headline: string;
  insights: AiInsight[];
  generated: string;
  askHref?: string;
}) {
  return (
    <Card>
      <CardHeader
        title="Summary"
        description={generated}
        action={
          askHref && (
            <Link href={askHref} className="text-sm font-medium text-link hover:underline">
              Ask your team
            </Link>
          )
        }
      />

      <p className="max-w-3xl px-4 pt-3 pb-3 text-base text-fg text-pretty sm:px-5">{headline}</p>

      <ul className="mx-2 divide-y divide-border border-t border-border pb-2 sm:mx-3">
        {insights.map((ins) => {
          const inner = (
            <>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-medium text-fg">{ins.title}</span>
                <span className="block text-sm text-fg-secondary text-pretty">{ins.text}</span>
              </span>
              <span className="tabular shrink-0 text-right text-base font-medium text-fg">{ins.metric}</span>
              <ChevronRight className={ins.href ? "size-4 shrink-0 text-fg-secondary" : "invisible size-4 shrink-0"} />
            </>
          );
          return (
            <li key={ins.title}>
              {ins.href ? (
                <Link href={ins.href} className="flex items-center gap-4 rounded-md px-2 py-3 hover:bg-surface-hover">
                  {inner}
                </Link>
              ) : (
                <div className="flex items-center gap-4 px-2 py-3">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
