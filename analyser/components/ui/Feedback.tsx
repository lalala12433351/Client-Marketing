import { AlertTriangle, CheckCircle2, Info, XCircle, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-md bg-neutral-bg", className)} />;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-10 text-center", className)}>
      {Icon && (
        <span className="mb-3 grid size-10 place-items-center rounded-full bg-surface-subdued text-fg-secondary">
          <Icon className="size-5" />
        </span>
      )}
      <p className="text-base font-semibold text-fg">{title}</p>
      {description && <p className="mt-1 max-w-sm text-base text-fg-secondary">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

type BannerTone = "info" | "success" | "warning" | "critical";

const bannerStyle: Record<BannerTone, { icon: LucideIcon; cls: string; iconCls: string }> = {
  info: { icon: Info, cls: "bg-info-bg", iconCls: "text-info" },
  success: { icon: CheckCircle2, cls: "bg-success-bg", iconCls: "text-success" },
  warning: { icon: AlertTriangle, cls: "bg-warning-bg", iconCls: "text-warning" },
  critical: { icon: XCircle, cls: "bg-critical-bg", iconCls: "text-critical" },
};

/** Inline callout, e.g. "Meta connection broken — reconnect" or the AI summary. */
export function Banner({
  tone = "info",
  title,
  children,
  action,
  icon,
  className,
}: {
  tone?: BannerTone;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  const s = bannerStyle[tone];
  const Icon = s.icon;
  return (
    <div role={tone === "critical" ? "alert" : "status"} className={cn("flex gap-3 rounded-lg px-4 py-3", s.cls, className)}>
      <span className={cn("mt-0.5 shrink-0", s.iconCls)}>{icon ?? <Icon className="size-5" />}</span>
      <div className="min-w-0 flex-1 text-base">
        {title && <p className="font-semibold text-fg">{title}</p>}
        {children && <div className="text-fg">{children}</div>}
        {action && <div className="mt-2 flex flex-wrap gap-2">{action}</div>}
      </div>
    </div>
  );
}
