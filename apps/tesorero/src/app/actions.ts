"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { getLocale } from "@/lib/locale";
import { HOME } from "@/lib/me";
import { normalizeMobile } from "@/lib/phone";
import { clearSession, setSession, setTenant } from "@/lib/session";
import type { Me, User } from "@/lib/types";
import { MESSAGES as REGISTRO } from "./(marketing)/registro/messages";

export type ActionState = { error?: string; ok?: string } | undefined;

function fail(e: unknown): ActionState {
  if (e instanceof ApiError) return { error: e.message };
  throw e;
}

export async function demoLogin(email: string) {
  const res = await api<{ token: string; user: User }>("/auth/demo-login", {
    method: "POST", body: { email }, auth: false, tenantId: null,
  });
  const me = await api<Me>("/me", { tenantId: null, token: res.token });
  await setSession(res.token, res.user.kind === "client" ? me.tenants[0]?.id : undefined);
  redirect(HOME[res.user.kind]);
}

export async function logout() {
  await clearSession();
  redirect("/");
}

export async function switchTenant(tenantId: string, to: string) {
  await setTenant(tenantId);
  redirect(to);
}

export async function register(_: ActionState, form: FormData): Promise<ActionState> {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const address = text("address"), comuna = text("comuna"), city = text("city");
  const phone = text("phone") || null;
  // Same rules the API applies (it normalizes the phone), checked first so the visitor gets a
  // message in their language rather than the API's Spanish one (the form sends noValidate).
  const t = REGISTRO[await getLocale()].form;
  if (text("legal_name").length < 3) return { error: t.legalNameError };
  if (text("giro").length < 3) return { error: t.giroError };
  if (address.length < 3) return { error: t.addressError };
  if (comuna.length < 2) return { error: t.comunaError };
  if (city.length < 2) return { error: t.cityError };
  if (phone && !normalizeMobile(phone)) return { error: t.phoneError };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text("email"))) return { error: t.emailError };
  if (text("full_name").length < 3) return { error: t.fullNameError };
  let res: { token: string; tenant_id: string };
  try {
    res = await api("/public/register", {
      method: "POST", auth: false, tenantId: null,
      body: {
        legal_name: text("legal_name"), rut: form.get("rut"), giro: text("giro"),
        address, comuna, city, phone,
        plan: form.get("plan"), email: text("email"), full_name: text("full_name"),
        accept_synthetic: form.get("accept_synthetic") === "on",
      },
    });
  } catch (e) {
    return fail(e);
  }
  await setSession(res.token, res.tenant_id);
  redirect("/app?bienvenida=1");
}

export async function f29Transition(_: ActionState, form: FormData): Promise<ActionState> {
  const period = String(form.get("period"));
  const action = String(form.get("action"));
  const tenantId = form.get("tenant_id") ? String(form.get("tenant_id")) : undefined;
  try {
    await api(`/f29/${period}/transition`, {
      method: "POST", tenantId,
      body: { action, comment: form.get("comment") || null, folio: form.get("folio") || null },
    });
  } catch (e) {
    return fail(e);
  }
  revalidatePath("/", "layout");
  const done: Record<string, string> = {
    submit: "Enviado a revisión de tu contador.",
    approve: "F29 aprobado. Queda registrado en la auditoría.",
    return: "Devuelto al cliente con tu comentario.",
    mark_filed: "Declaración registrada con su folio.",
  };
  return { ok: done[action] };
}

export async function createMovement(_: ActionState, form: FormData): Promise<ActionState> {
  try {
    await api("/movements", {
      method: "POST",
      body: {
        doc_type: form.get("doc_type"), folio: form.get("folio") || null,
        counterparty_name: form.get("counterparty_name"),
        counterparty_rut: form.get("counterparty_rut") || null,
        description: form.get("description") || "", category: form.get("category"),
        issue_date: form.get("issue_date"),
        net_amount: Number(String(form.get("net_amount") ?? "0").replace(/\D/g, "")),
        exempt_amount: 0,
      },
    });
  } catch (e) {
    return fail(e);
  }
  revalidatePath("/app", "layout");
  return { ok: "Movimiento registrado." };
}

export async function deleteMovement(id: string) {
  await api(`/movements/${id}`, { method: "DELETE" });
  revalidatePath("/app", "layout");
}

export async function syncProvider(period: string): Promise<ActionState> {
  try {
    const r = await api<{ created: number }>("/integrations/sync", { method: "POST", body: { period } });
    revalidatePath("/app", "layout");
    return { ok: r.created ? `${r.created} documento(s) nuevos importados.` : "Todo al día: no hay documentos nuevos." };
  } catch (e) {
    return fail(e);
  }
}

export async function reviewDocument(tenantId: string, id: string, decision: "procesado" | "rechazado") {
  await api(`/documents/${id}/review?decision=${decision}`, { method: "POST", tenantId });
  revalidatePath("/contador", "layout");
}

export async function assignAccountant(_: ActionState, form: FormData): Promise<ActionState> {
  try {
    await api("/admin/assignments", {
      method: "POST", tenantId: null,
      body: { tenant_id: form.get("tenant_id"), accountant_id: form.get("accountant_id") },
    });
  } catch (e) {
    return fail(e);
  }
  revalidatePath("/admin");
  return { ok: "Contador asignado." };
}
