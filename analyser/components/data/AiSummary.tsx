"use client";

import { Check, Copy, RotateCcw, Sparkles, ThumbsDown, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Card, CardFooter } from "@/components/ui/Card";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/cn";

/**
 * AI-written read of the period as plain paragraphs.
 * Wrap key figures in **double asterisks** to highlight them.
 */
export function AiSummary({
  paragraphs,
  updated,
  askHref,
}: {
  paragraphs: string[];
  /** e.g. "Updated 2 hours ago" */
  updated?: string;
  askHref?: string;
}) {
  const [run, setRun] = useState(0);
  const [copied, setCopied] = useState(false);
  const [vote, setVote] = useState<"up" | "down" | null>(null);

  // Each block starts where the previous one ended, so the answer "writes itself" top to bottom.
  const starts: number[] = [];
  let n = 0;
  for (const p of paragraphs) {
    starts.push(n);
    n += wordCount(p);
  }

  const copy = async () => {
    const plain = paragraphs.join("\n\n").replace(/\*\*/g, "");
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
        <div className="max-w-3xl space-y-3 text-base leading-relaxed text-fg-secondary text-pretty">
          {paragraphs.map((p, i) => (
            <p key={i}>
              <Streamed text={p} start={starts[i]} />
            </p>
          ))}
        </div>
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
