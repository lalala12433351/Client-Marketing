import { Loader2 } from "lucide-react";
import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "tertiary" | "critical" | "plain";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-semibold transition-[background-color,box-shadow,transform] duration-100 active:translate-y-px disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-primary-fg shadow-button-primary hover:bg-primary-hover",
  secondary: "bg-surface text-fg shadow-[var(--shadow-button),0_0_0_1px_var(--color-border)] hover:bg-surface-hover",
  tertiary: "text-fg hover:bg-black/[0.05]",
  critical: "bg-critical text-white shadow-button-primary hover:bg-[#a30a1f]",
  plain: "h-auto px-0 text-link hover:text-link-hover hover:underline active:translate-y-0",
};

const sizes: Record<Size, string> = {
  sm: "h-7 px-2 text-sm",
  md: "h-8 px-3 text-base",
  lg: "h-10 px-4 text-base",
};

const iconOnly: Record<Size, string> = { sm: "w-7 px-0", md: "w-8 px-0", lg: "w-10 px-0" };

export type ButtonStyleProps = {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  trailingIcon?: ReactNode;
  /** Square button with only an icon; pass `aria-label`. */
  iconOnly?: boolean;
  fullWidth?: boolean;
};

export function buttonClass({ variant = "secondary", size = "md", iconOnly: io, fullWidth }: ButtonStyleProps) {
  return cn(base, variant !== "plain" && sizes[size], variants[variant], io && iconOnly[size], fullWidth && "w-full");
}

type ButtonProps = ButtonStyleProps & ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean };

export function Button({
  variant,
  size,
  icon,
  trailingIcon,
  iconOnly: io,
  fullWidth,
  loading,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonClass({ variant, size, iconOnly: io, fullWidth }), className)}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : icon}
      {children}
      {trailingIcon}
    </button>
  );
}

type LinkButtonProps = ButtonStyleProps & ComponentProps<typeof Link>;

export function LinkButton({ variant, size, icon, trailingIcon, iconOnly: io, fullWidth, className, children, ...rest }: LinkButtonProps) {
  return (
    <Link className={cn(buttonClass({ variant, size, iconOnly: io, fullWidth }), className)} {...rest}>
      {icon}
      {children}
      {trailingIcon}
    </Link>
  );
}

/** Inline text link in body copy ("Add cost per item"). */
export function TextLink({ className, ...rest }: ComponentProps<typeof Link>) {
  return <Link className={cn("font-medium text-link hover:text-link-hover hover:underline", className)} {...rest} />;
}
