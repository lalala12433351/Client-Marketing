"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "./session";

/**
 * Placeholder session until the backend has real auth.
 * Any well-formed email and a password of 8+ characters signs in; the cookie only marks the browser as signed in.
 * Swap `login` for a call to the auth API.
 */

export type LoginState = {
  error?: string;
  fieldErrors?: { email?: string; password?: string };
  email?: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Only allow same-site paths, so `?next=` can't send people off to another site. */
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/login") ? next : "/";
}

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");

  const fieldErrors: LoginState["fieldErrors"] = {};
  if (!email) fieldErrors.email = "Enter your email";
  else if (!EMAIL.test(email)) fieldErrors.email = "Enter an email like name@company.com";
  if (!password) fieldErrors.password = "Enter your password";
  else if (password.length < 8) fieldErrors.password = "Passwords are at least 8 characters";
  if (fieldErrors.email || fieldErrors.password) return { fieldErrors, email };

  (await cookies()).set(SESSION_COOKIE, email, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: form.get("remember") ? 60 * 60 * 24 * 30 : undefined,
  });

  redirect(safeNext(form.get("next")));
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
