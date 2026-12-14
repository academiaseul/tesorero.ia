import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { api } from "./api";
import { getSession } from "./session";
import type { Me, User } from "./types";

export const getMe = cache(async () => api<Me>("/me", { tenantId: null }));

export const HOME: Record<User["kind"], string> = {
  client: "/app",
  accountant: "/contador",
  admin: "/admin",
};

/** Guard a portal: right persona, and (for clients) an active tenant. */
export async function requireKind(kind: User["kind"]) {
  const me = await getMe();
  if (me.user.kind !== kind) redirect(HOME[me.user.kind]);
  const { tenantId } = await getSession();
  return { me, tenantId };
}

/** Today in the demo calendar (pinned so the synthetic story is stable). */
export function currentPeriod(me: Me) {
  return me.today.slice(0, 7);
}
