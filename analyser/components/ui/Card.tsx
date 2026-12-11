import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** White rounded surface on the grey canvas. Children control their own padding via CardSection. */
export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("overflow-hidden rounded-lg bg-surface shadow-card", className)} {...rest} />;
}

export function CardHeader({
  title,
  description,
  action,
  divider,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  divider?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-3 px-4 pt-4 sm:px-5", divider ? "border-b border-border pb-4" : "pb-0", className)}>
      <div className="min-w-0">
        <h3 className="text-lg font-bold tracking-tight text-fg">{title}</h3>
        {description && <p className="mt-0.5 text-sm text-fg-secondary">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}

export function CardSection({
  className,
  divider,
  subdued,
  flush,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { divider?: boolean; subdued?: boolean; flush?: boolean }) {
  return (
    <div
      className={cn(
        !flush && "px-4 py-4 sm:px-5",
        divider && "border-t border-border",
        subdued && "bg-surface-subdued",
        className,
      )}
      {...rest}
    />
  );
}

/** Small footnote row at the bottom of a card: "3 ads · Synced from Meta 2 hours ago". */
export function CardFooter({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("border-t border-border px-4 py-3 text-sm text-fg-secondary sm:px-5", className)} {...rest} />;
}
