"use client";

import { Check, Copy, RotateCcw, Sparkles, ThumbsDown, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Card, CardFooter } from "@/components/ui/Card";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/cn";

export type AiSummarySection = {
  label: string;
  text: string;
  /** Colour the label only when the section is a status call-out. */
  tone?: "warning";
};

/**
 * AI-written read of the period, laid out like an agent's answer:
 * a one-line verdict, then labelled findings, then when it was written.
 * Wrap key figures in **double asterisks** to highlight them.
 */
export function AiSummary({
  headline,
  sections = [],
  updated,
  askHref,
}: {
  headline: string;
  sections?: AiSummarySection[];
  /** e.g. "Updated 2 hours ago" */
  updated?: string;
  askHref?: string;
}) {
  const [run, setRun] = useState(0);
  const [copied, setCopied] = useState(false);
  const [vote, setVote] = useState<"up" | "down" | null>(null);

  // Each block starts where the previous one ended, so the answer "writes itself" top to bottom.
  const starts: number[] = [];
  let n = wordCount(headline);
  for (const s of sections) {
    starts.push(n);
    n += wordCount(s.label) + wordCount(s.text);
  }

  const copy = async () => {
    const plain = [headline, ...sections.map((s) => `${s.label}: ${s.text}`)].join("\n\n").replace(/\*\*/g, "");
    await navigator.clipboard.writeText(plain);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Card>
      <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-5">
        <h3 className="flex items-center gap-2 text-lg font-bold tracking-tight text-fg">
          <Sparkles className="size-4 text-fg-secondary" strokeWidth={2} aria-hidden />
          AI Summary
        </h3>
        {askHref && (
          <Link href={askHref} className="text-sm font-medium text-link hover:underline">
            Ask your team
          </Link>
        )}
      </div>

      <div key={run} className="px-4 pt-3 pb-5 sm:px-5">
        <p className="max-w-3xl text-lg leading-relaxed font-medium text-fg text-pretty">
          <Streamed text={headline} start={0} />
        </p>

        {sections.length > 0 && (
          <dl className="mt-4 max-w-3xl divide-y divide-border border-t border-border">
            {sections.map((s, i) => (
              <div key={s.label} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
                <dt
                  className={cn(
                    "text-sm font-semibold",
                    s.tone === "warning" ? "text-warning" : "text-fg-secondary",
                  )}
                >
                  <Streamed text={s.label} start={starts[i]} />
                </dt>
                <dd className="text-base leading-relaxed text-fg-secondary text-pretty">
                  <Streamed text={s.text} start={starts[i] + wordCount(s.label)} />
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <CardFooter className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2">
        <span className="min-w-0">{updated}</span>
        <div className="-mr-1.5 flex items-center gap-0.5">
          <IconAction label={copied ? "Copied" : "Copy summary"} onClick={copy}>
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          </IconAction>
          <IconAction label="Regenerate" onClick={() => setRun((r) => r + 1)}>
            <RotateCcw className="size-4" />
          </IconAction>
          <IconAction label="Helpful" pressed={vote === "up"} onClick={() => setVote((v) => (v === "up" ? null : "up"))}>
            <ThumbsUp className="size-4" />
          </IconAction>
          <IconAction label="Not helpful" pressed={vote === "down"} onClick={() => setVote((v) => (v === "down" ? null : "down"))}>
            <ThumbsDown className="size-4" />
          </IconAction>
        </div>
      </CardFooter>
    </Card>
  );
}

function wordCount(text: string) {
  return text.replace(/\*\*/g, "").split(/\s+/).filter(Boolean).length;
}

/** Renders text word by word with a staggered fade, bolding **highlighted** runs. */
function Streamed({ text, start }: { text: string; start: number }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  let i = start;
  return (
    <>
      {parts.map((part, p) =>
        part.split(/(\s+)/).map((word, w) => {
          if (!word) return null;
          if (/^\s+$/.test(word)) return word;
          const style = { animationDelay: `${i++ * 14}ms` } as CSSProperties;
          return (
            <span
              key={`${p}-${w}`}
              style={style}
              className={cn(
                "animate-[fade-in_240ms_var(--ease-out)_both]",
                p % 2 === 1 && "tabular font-semibold text-fg",
              )}
            >
              {word}
            </span>
          );
        }),
      )}
    </>
  );
}

function IconAction({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip content={label}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        onClick={onClick}
        className={cn(
          "inline-flex size-7 items-center justify-center rounded-md transition-colors duration-100 hover:bg-black/[0.05] hover:text-fg",
          pressed ? "text-fg" : "text-fg-secondary",
        )}
      >
        {children}
      </button>
    </Tooltip>
  );
}
