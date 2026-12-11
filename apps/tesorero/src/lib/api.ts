import "server-only";
import { redirect } from "next/navigation";
import { getSession } from "./session";

export const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

type Opts = { method?: string; body?: unknown; tenantId?: string | null; auth?: boolean; token?: string };

/** Server-side call to the FastAPI backend. Auth + tenant come from httpOnly cookies. */
export async function api<T>(path: string, opts: Opts = {}): Promise<T> {
  const session = await getSession();
  const token = opts.token ?? session.token;
  const tenantId = session.tenantId;
  const headers: Record<string, string> = {};
  if (opts.auth !== false) {
    if (!token) redirect("/ingresar");
    headers.Authorization = `Bearer ${token}`;
  }
  const tenant = opts.tenantId === undefined ? tenantId : opts.tenantId;
  if (tenant) headers["X-Tenant-Id"] = tenant;
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(`${API_URL}/api${path}`, {
    method: opts.method ?? "GET",
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    cache: "no-store",
  });
  if (res.status === 401) redirect("/ingresar?expirada=1");
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const detail = typeof data.detail === "string" ? data.detail
      : Array.isArray(data.detail) ? data.detail.map((d: { msg: string }) => d.msg.replace(/^Value error, /, "")).join(". ")
      : "Ocurrió un error inesperado";
    throw new ApiError(res.status, detail);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
