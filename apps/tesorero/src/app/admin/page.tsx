import { Badge, Button, Callout, Card, PageHeader, Select, date } from "@tesorero/ui";
import { assignAccountant } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { api } from "@/lib/api";
import { formatMobile } from "@/lib/phone";
import type { Tenant, User } from "@/lib/types";

export const metadata = { title: "Empresas" };

type Row = Tenant & { created_at: string; members: number; accountants: User[] };
const PLAN: Record<string, string> = { esencial: "Esencial", pyme: "Pyme", pyme_plus: "Pyme Plus" };

export default async function AdminTenants() {
  const [rows, users] = await Promise.all([
    api<Row[]>("/admin/tenants", { tenantId: null }),
    api<User[]>("/admin/users", { tenantId: null }),
  ]);
  const accountants = users.filter((u) => u.kind === "accountant");
  return (
    <>
      <PageHeader eyebrow="Plataforma" title="Empresas" description={`${rows.length} empresas registradas`} />
      <div className="mb-4">
        <Callout tone="info">Por diseño, la administración gestiona empresas y accesos, pero <strong>no puede ver la contabilidad</strong> de los clientes. Esto lo exige la base de datos, no solo la interfaz.</Callout>
      </div>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <caption className="sr-only">Empresas</caption>
            <thead className="border-b border-line bg-canvas text-left text-xs uppercase tracking-wide text-ink-subtle">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Empresa</th>
                <th scope="col" className="px-5 py-3 font-medium">Plan</th>
                <th scope="col" className="px-5 py-3 font-medium">Contador(es)</th>
                <th scope="col" className="px-5 py-3 font-medium">Alta</th>
                <th scope="col" className="px-5 py-3 font-medium">Asignar contador</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((t) => (
                <tr key={t.id}>
                  <td className="px-5 py-3">
                    <p className="font-medium">{t.legal_name}</p>
                    <p className="text-xs text-ink-subtle">{t.rut} · {t.members} usuario(s) {t.is_synthetic ? "· ficticia" : ""}</p>
                    <ContactLine tenant={t} />
                  </td>
                  <td className="px-5 py-3"><Badge>{PLAN[t.plan] ?? t.plan}</Badge></td>
                  <td className="px-5 py-3">{t.accountants.map((a) => a.full_name).join(", ") || <span className="text-danger-700">Sin asignar</span>}</td>
                  <td className="tabular px-5 py-3 text-ink-muted">{date(t.created_at)}</td>
                  <td className="px-5 py-3">
                    <ActionForm action={assignAccountant} className="flex gap-2">
                                              <>
                          <input type="hidden" name="tenant_id" value={t.id} />
                          <label className="sr-only" htmlFor={`acc-${t.id}`}>Contador para {t.legal_name}</label>
                          <Select id={`acc-${t.id}`} name="accountant_id" className="h-8 w-40 text-xs">
                            {accountants.map((a) => <option key={a.id} value={a.id}>{a.full_name}</option>)}
                          </Select>
                          <SubmitButton size="sm" variant="secondary">Asignar</SubmitButton>
                        </>
                    </ActionForm>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

/** Address and mobile the company gave at sign-up; nothing for companies without them. */
function ContactLine({ tenant: t }: { tenant: Tenant }) {
  const address = [t.address, t.comuna, t.city].filter(Boolean).join(", ");
  const line = [address, t.phone ? formatMobile(t.phone) : ""].filter(Boolean).join(" · ");
  return line ? <p className="text-xs text-ink-subtle">{line}</p> : null;
}
