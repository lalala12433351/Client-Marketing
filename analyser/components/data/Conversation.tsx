"use client";

import { useEffect, useRef } from "react";
import { Divider } from "@/components/ui/Divider";
import { FileLink } from "@/components/ui/List";
import { cn } from "@/lib/cn";
import type { Message } from "@/lib/mock/client";

/** Minutes since midnight from "10:40 AM"; null if it can't be read. */
function minutes(time: string) {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time.trim());
  if (!m) return null;
  const h = (Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0);
  return h * 60 + Number(m[2]);
}

type Group = { day: string; from: Message["from"]; time: string; items: Message[] };

/** Consecutive messages from one sender, on one day, within 10 minutes of each other, share a header. */
function group(messages: Message[]): Group[] {
  const groups: Group[] = [];
  for (const m of messages) {
    const day = m.day ?? "Today";
    const last = groups.at(-1);
    const prev = last?.items.at(-1);
    const a = prev && minutes(prev.time);
    const b = minutes(m.time);
    const close = a != null && b != null && b - a <= 10;
    if (last && last.day === day && last.from === m.from && close) last.items.push(m);
    else groups.push({ day, from: m.from, time: m.time, items: [m] });
  }
  return groups;
}

/** Oldest at the top, newest at the bottom, scrolled to the latest message. */
export function Conversation({
  messages,
  names,
  className,
}: {
  messages: Message[];
  /** Header for each side: `me` is the reader's own side. */
  names: { me: string; them: string };
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [messages.length]);

  const groups = group(messages);
  const lastMine = [...messages].reverse().find((m) => m.from === "me");

  return (
    <div ref={box} className={cn("max-h-[36rem] overflow-y-auto px-4 py-4 sm:px-5", className)}>
      <ol className="flex flex-col gap-5">
        {groups.map((g, i) => (
          <li key={g.items[0].id} className="flex flex-col gap-5">
            {g.day !== groups[i - 1]?.day && (
              <Divider label={g.day} />
            )}
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-semibold text-fg">{names[g.from]}</span>
                <span className="caption tabular shrink-0">{g.time}</span>
              </div>
              <div className="mt-1 flex flex-col gap-2">
                {g.items.map((m) => (
                  <div key={m.id}>
                    {m.text && <p className="whitespace-pre-wrap break-words text-base leading-relaxed text-fg">{m.text}</p>}
                    {m.attachment && <FileLink name={m.attachment.name} meta={m.attachment.meta} />}
                    {m === lastMine && m.status && <p className="caption mt-1">{m.status}</p>}
                  </div>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

