"use client";

import { Eye, EyeOff } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useActionState, useState, type ReactNode } from "react";
import { login, type LoginState } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { Banner } from "@/components/ui/Feedback";
import { Checkbox, Input } from "@/components/ui/Field";

/** Taller fields than the in-app default, for the login card. */
const field = "h-11 rounded-lg border-border-strong px-3.5";

function Label({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <span aria-hidden className="ml-0.5 text-fg-secondary">
        *
      </span>
    </>
  );
}

export function LoginForm() {
  const next = useSearchParams().get("next") ?? "/";
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const [showPassword, setShowPassword] = useState(false);
  const [showReset, setShowReset] = useState(false);

  return (
    <div className="mt-7">
      <form action={action} noValidate className="flex flex-col gap-5">
        <input type="hidden" name="next" value={next} />

        {state.error && <Banner tone="critical">{state.error}</Banner>}

        <Input
          label={<Label>Email</Label>}
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="you@company.com"
          autoFocus
          defaultValue={state.email}
          error={state.fieldErrors?.email}
          className={field}
        />

        <Input
          label={<Label>Password</Label>}
          name="password"
          type={showPassword ? "text" : "password"}
          required
          autoComplete="current-password"
          placeholder="Your password"
          error={state.fieldErrors?.password}
          className={field}
          suffix={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="grid size-8 place-items-center rounded-md hover:bg-black/[0.05] hover:text-fg"
            >
              {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
            </button>
          }
        />

        <div className="flex items-center justify-between gap-3">
          <Checkbox name="remember" label="Remember me" defaultChecked />
          <button
            type="button"
            onClick={() => setShowReset((v) => !v)}
            aria-expanded={showReset}
            className="text-base font-semibold text-link hover:text-link-hover hover:underline"
          >
            Forgot password?
          </button>
        </div>

        <Button type="submit" variant="primary" fullWidth loading={pending} className="h-11 rounded-lg">
          Log in
        </Button>
      </form>

      {showReset && (
        <Banner tone="info" className="mt-4">
          Ask your account manager to reset your password. They’ll email you a new link.
        </Banner>
      )}
    </div>
  );
}
