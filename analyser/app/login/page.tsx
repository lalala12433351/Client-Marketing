import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { Logo } from "@/components/shell/Logo";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center px-4 py-10 sm:justify-center">
      <div className="w-full max-w-[30rem]">
        <Logo inverse={false} preload className="mx-auto mb-8 h-10" />
        <div className="rounded-xl border border-border bg-surface px-6 py-8 shadow-card sm:px-10 sm:py-10">
          <h1 className="text-2xl font-semibold tracking-tight text-fg">Welcome back</h1>
          <p className="mt-2 text-base text-fg-secondary">Log in to your Arcle dashboard.</p>
          <Suspense>
            <LoginForm />
          </Suspense>
          <div className="mt-8 border-t border-border pt-6 text-base text-fg-secondary">
            New to Arcle? <span className="font-medium text-fg">Your account manager will send you an invite.</span>
          </div>
        </div>
      </div>
    </main>
  );
}
