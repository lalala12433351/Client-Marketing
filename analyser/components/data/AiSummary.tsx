"use client";

import { ArrowRight, Sparkles, ThumbsDown, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { accentInk, type Accent } from "@/lib/colors";
import { Card } from "@/components/ui/Card";

export type AiInsight = { kind: "win" | "watch" | "next"; title: string; text: string; metric: string; href?: string };

// The number's colour says what kind of insight it is.
const kinds: Record<AiInsight["kind"], { accent: Accent }> = {
  win: { accent: "green" },
  watch: { accent: "orange" },
  next: { accent: "violet" },
};

/**
 * Plain-language read of the period: one headline, then what worked, what to watch and what is next.
 * Each insight links to the page with the detail.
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
  const [vote, setVote] = useState<"up" | "down" | null>(null);

  return (
    <Card>
      <div className="px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-violet-ink">
            <Sparkles className="size-4" />
            AI summary
          </p>
          <p className="text-sm text-fg-secondary">{generated}</p>
        </div>
        <p className="mt-2 max-w-3xl text-lg font-semibold text-fg text-pretty">{headline}</p>
      </div>

      <ul className="mt-4 grid border-t border-border sm:grid-cols-3 sm:divide-x sm:divide-border max-sm:divide-y max-sm:divide-border">
        {insights.map((ins) => {
          const k = kinds[ins.kind];
          return (
            <li key={ins.title} className="flex flex-col px-4 py-4 sm:px-5">
              <p className="tabular text-xl font-semibold tracking-tight" style={{ color: accentInk(k.accent) }}>
                {ins.metric}
              </p>
              <p className="mt-1 text-base font-medium text-fg">{ins.title}</p>
              <p className="mt-1 flex-1 text-sm text-fg-secondary">{ins.text}</p>
              {ins.href && (
                <Link href={ins.href} className="mt-3 inline-flex w-fit items-center gap-1 text-sm font-medium text-link hover:underline">
                  See details
                  <ArrowRight className="size-3.5" />
                </Link>
              )}
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2.5 text-sm text-fg-secondary sm:px-5">
        <span className="flex items-center gap-1">
          {vote ? (
            <span>Thanks for the feedback.</span>
          ) : (
            <>
              <span className="mr-1">Was this useful?</span>
              <button type="button" aria-label="Useful" onClick={() => setVote("up")} className="grid size-7 place-items-center rounded-md hover:bg-black/[0.05] hover:text-fg">
                <ThumbsUp className="size-4" />
              </button>
              <button type="button" aria-label="Not useful" onClick={() => setVote("down")} className="grid size-7 place-items-center rounded-md hover:bg-black/[0.05] hover:text-fg">
                <ThumbsDown className="size-4" />
              </button>
            </>
          )}
        </span>
        {askHref && (
          <Link href={askHref} className="font-medium text-link hover:underline">
            Ask your team about this
          </Link>
        )}
      </div>
    </Card>
  );
}
