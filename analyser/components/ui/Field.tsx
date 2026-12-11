"use client";

import { CalendarDays, Check, ChevronDown, Eye, EyeOff, Search } from "lucide-react";
import { useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-md border border-border-input bg-surface px-3 text-base text-fg placeholder:text-fg-disabled transition-[border-color,box-shadow] hover:border-fg-secondary focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus disabled:cursor-not-allowed disabled:bg-surface-subdued disabled:text-fg-disabled";

type FieldWrapProps = {
  label?: ReactNode;
  help?: ReactNode;
  error?: ReactNode;
  id: string;
  children: ReactNode;
  className?: string;
};

function FieldWrap({ label, help, error, id, children, className }: FieldWrapProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      {label && (
        <label htmlFor={id} className="text-base font-medium text-fg">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-msg`} className="text-sm text-critical">
          {error}
        </p>
      ) : help ? (
        <p id={`${id}-msg`} className="text-sm text-fg-secondary">
          {help}
        </p>
      ) : null}
    </div>
  );
}

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> & {
  label?: ReactNode;
  help?: ReactNode;
  error?: ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
  wrapperClassName?: string;
};

export function Input({ label, help, error, prefix, suffix, wrapperClassName, className, id: idProp, ...rest }: InputProps) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldWrap label={label} help={help} error={error} id={id} className={wrapperClassName}>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-fg-secondary">{prefix}</span>}
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || help ? `${id}-msg` : undefined}
          className={cn(
            control,
            "h-9",
            prefix && "pl-8",
            suffix && "pr-10",
            error && "border-critical bg-critical-bg/40 focus:border-critical focus:ring-critical",
            className,
          )}
          {...rest}
        />
        {suffix && <span className="absolute inset-y-0 right-2 flex items-center text-fg-secondary">{suffix}</span>}
      </div>
    </FieldWrap>
  );
}

export function SearchInput({ className, ...rest }: Omit<InputProps, "prefix">) {
  return <Input type="search" prefix={<Search className="size-4" />} className={className} {...rest} />;
}

/** Password with a show/hide toggle. */
export function PasswordInput(props: Omit<InputProps, "type" | "suffix">) {
  const [shown, setShown] = useState(false);
  return (
    <Input
      type={shown ? "text" : "password"}
      autoComplete="new-password"
      {...props}
      suffix={
        <button
          type="button"
          onClick={() => setShown((v) => !v)}
          aria-label={shown ? "Hide password" : "Show password"}
          aria-pressed={shown}
          className="grid size-7 place-items-center rounded-md hover:bg-fill-hover hover:text-fg"
        >
          {shown ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      }
    />
  );
}

/** Date field (ISO yyyy-mm-dd value) with a calendar icon; the browser's own picker opens on click. */
export function DateInput({ className, ...rest }: Omit<InputProps, "type" | "prefix">) {
  return (
    <Input
      type="date"
      prefix={<CalendarDays className="size-4" />}
      className={cn("tabular [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:size-full [&::-webkit-calendar-picker-indicator]:cursor-pointer", className)}
      {...rest}
    />
  );
}

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: ReactNode;
  help?: ReactNode;
  error?: ReactNode;
  wrapperClassName?: string;
};

/** Multi-line text: notes, replies, change details. */
export function Textarea({ label, help, error, wrapperClassName, className, id: idProp, rows = 3, ...rest }: TextareaProps) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldWrap label={label} help={help} error={error} id={id} className={wrapperClassName}>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || help ? `${id}-msg` : undefined}
        className={cn(control, "resize-y py-2 leading-relaxed", error && "border-critical focus:border-critical focus:ring-critical", className)}
        {...rest}
      />
    </FieldWrap>
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: ReactNode;
  help?: ReactNode;
  error?: ReactNode;
  options: { value: string; label: string }[];
  wrapperClassName?: string;
};

export function Select({ label, help, error, options, wrapperClassName, className, id: idProp, ...rest }: SelectProps) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldWrap label={label} help={help} error={error} id={id} className={wrapperClassName}>
      <div className="relative">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          className={cn(control, "h-9 appearance-none pr-9", error && "border-critical", className)}
          {...rest}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-fg-secondary" />
      </div>
    </FieldWrap>
  );
}

export function Checkbox({
  label,
  help,
  className,
  id: idProp,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: ReactNode; help?: ReactNode }) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <div className={cn("flex gap-2", className)}>
      <span className="relative mt-0.5 grid size-4 shrink-0 place-items-center">
        <input
          id={id}
          type="checkbox"
          className="peer size-4 appearance-none rounded-xs border border-border-input bg-surface checked:border-primary checked:bg-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus"
          {...rest}
        />
        <Check className="pointer-events-none absolute size-3 text-white opacity-0 peer-checked:opacity-100" strokeWidth={3} />
      </span>
      <label htmlFor={id} className="text-base text-fg">
        {label}
        {help && <span className="block text-sm text-fg-secondary">{help}</span>}
      </label>
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: ReactNode;
  disabled?: boolean;
}) {
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-2 text-base", disabled && "cursor-not-allowed opacity-50")}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-5 w-9 rounded-full transition-colors",
          checked ? "bg-primary" : "bg-border-strong",
        )}
      >
        <span
          className={cn(
            "absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow transition-transform duration-150",
            checked && "translate-x-4",
          )}
        />
      </button>
      {label}
    </label>
  );
}
