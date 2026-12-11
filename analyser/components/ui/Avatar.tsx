import { cn } from "@/lib/cn";

const sizes = {
  xs: "size-5 text-2xs",
  sm: "size-7 text-xs",
  md: "size-8 text-sm",
  lg: "size-10 text-base",
};

/** Deterministic identity colour (tokens --color-avatar-1…8) so a workspace keeps its colour everywhere. */
const palette = Array.from({ length: 8 }, (_, i) => `var(--color-avatar-${i + 1})`);

function colorFor(seed: string) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return palette[h % palette.length];
}

export function Avatar({
  initials,
  color,
  size = "md",
  square,
  className,
  label,
}: {
  initials: string;
  color?: string;
  size?: keyof typeof sizes;
  /** Rounded square (workspaces, brands) instead of a circle (people). */
  square?: boolean;
  className?: string;
  label?: string;
}) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "inline-grid shrink-0 select-none place-items-center font-semibold uppercase text-avatar-fg",
        square ? "rounded-md" : "rounded-full",
        sizes[size],
        className,
      )}
      style={{ backgroundColor: color ?? colorFor(initials) }}
    >
      {initials.slice(0, 2)}
    </span>
  );
}
