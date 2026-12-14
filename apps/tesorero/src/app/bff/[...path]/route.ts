import { NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/lib/api";
import { getSession } from "@/lib/session";

/**
 * Backend-for-frontend proxy for client components (uploads, downloads, chat).
 * The browser never sees the JWT: it lives in an httpOnly cookie and is attached here.
 */
const ALLOWED = [/^documents(\/[\w-]+\/download)?$/, /^assistant\/chat$/];

async function forward(req: NextRequest, path: string[]) {
  const target = path.join("/");
  if (!ALLOWED.some((re) => re.test(target))) {
    return NextResponse.json({ detail: "No encontrado" }, { status: 404 });
  }
  const { token, tenantId } = await getSession();
  if (!token) return NextResponse.json({ detail: "No autenticado" }, { status: 401 });

  // Accountants act on many tenants: they may name one with ?t=. The API still checks
  // the assignment, so this only selects a tenant, it never grants access.
  const search = new URLSearchParams(req.nextUrl.search);
  const tenant = search.get("t") ?? tenantId;
  search.delete("t");
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (tenant) headers["X-Tenant-Id"] = tenant;
  const contentType = req.headers.get("content-type");
  if (contentType) headers["Content-Type"] = contentType;

  const qs = search.toString();
  const res = await fetch(`${API_URL}/api/${target}${qs ? `?${qs}` : ""}`, {
    method: req.method,
    headers,
    body: req.method === "GET" ? undefined : await req.arrayBuffer(),
    cache: "no-store",
  });
  const out = new NextResponse(res.body, { status: res.status });
  for (const h of ["content-type", "content-disposition", "x-content-type-options"]) {
    const v = res.headers.get(h);
    if (v) out.headers.set(h, v);
  }
  return out;
}

type Ctx = { params: Promise<{ path: string[] }> };
export async function GET(req: NextRequest, { params }: Ctx) { return forward(req, (await params).path); }
export async function POST(req: NextRequest, { params }: Ctx) { return forward(req, (await params).path); }
