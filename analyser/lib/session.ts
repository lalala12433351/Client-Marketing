/** Cookie that marks a browser as signed in. Read by `proxy.ts`, written by `lib/auth.ts`. */
export const SESSION_COOKIE = "arcle_session";

/** Who is signed in: a client, or someone on the Arcle team. Gates `/admin`. */
export const ROLE_COOKIE = "arcle_role";

export type Role = "client" | "admin";

/** Placeholder until the auth API returns a role: Arcle staff sign in with an @arcle.in address. */
export function roleFor(email: string): Role {
  return email.trim().toLowerCase().endsWith("@arcle.in") ? "admin" : "client";
}
