"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ROLE_COOKIE, roleFor, SESSION_COOKIE } from "./session";

/**
 * Placeholder session until the backend has real auth.
 * Clients: any well-formed email and a password of 8+ characters signs in to the client app.
 * Arcle team: only the default admin login below opens the internal view (`/admin`).
 * The cookie only marks the browser as signed in. Swap `login` for a call to the auth API.
 */

/** Default admin login until real accounts exist. Override with ADMIN_EMAIL / ADMIN_PASSWORD in `.env.local`. */
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL ?? "admin@arcle.in").toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "arcle-admin-2026";

export type LoginState = {
  error?: string;
  fieldErrors?: { email?: string; password?: string };
  email?: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Only allow same-site paths, so `?next=` can't send people off to another site. */
function safeNext(value: FormDataEntryValue | null, home: string) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/login") && next !== "/" ? next : home;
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

  const role = roleFor(email);
  if (role === "admin" && (email.toLowerCase() !== ADMIN_EMAIL || password !== ADMIN_PASSWORD)) {
    return { error: "That email and password don’t match an Arcle team account.", email };
  }
  const opts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: form.get("remember") ? 60 * 60 * 24 * 30 : undefined,
  };
  const jar = await cookies();
  jar.set(SESSION_COOKIE, email, opts);
  jar.set(ROLE_COOKIE, role, opts);

  const home = role === "admin" ? "/admin" : "/";
  const next = safeNext(form.get("next"), home);
  // A client can't be sent into the internal view by a crafted ?next=.
  redirect(role === "client" && next.startsWith("/admin") ? "/" : next);
}

export async function logout() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete(ROLE_COOKIE);
  redirect("/login");
}
