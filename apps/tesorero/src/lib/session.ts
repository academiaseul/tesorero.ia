import "server-only";
import { cookies } from "next/headers";

export const TOKEN_COOKIE = "tz_token";
export const TENANT_COOKIE = "tz_tenant";

const base = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 8,
};

export async function getSession() {
  const jar = await cookies();
  return { token: jar.get(TOKEN_COOKIE)?.value, tenantId: jar.get(TENANT_COOKIE)?.value };
}

export async function setSession(token: string, tenantId?: string) {
  const jar = await cookies();
  jar.set(TOKEN_COOKIE, token, base);
  if (tenantId) jar.set(TENANT_COOKIE, tenantId, base);
  else jar.delete(TENANT_COOKIE);
}

export async function setTenant(tenantId: string) {
  (await cookies()).set(TENANT_COOKIE, tenantId, base);
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(TOKEN_COOKIE);
  jar.delete(TENANT_COOKIE);
}
