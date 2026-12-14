import { Badge, Card, PageHeader } from "@tesorero/ui";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

export const metadata = { title: "Usuarios" };
const KIND = { client: { label: "Cliente", tone: "neutral" }, accountant: { label: "Contador FyR", tone: "mint" }, admin: { label: "Administración", tone: "dark" } } as const;

export default async function Usuarios() {
  const users = await api<User[]>("/admin/users", { tenantId: null });
  return (
    <>
      <PageHeader eyebrow="Accesos" title="Usuarios" description="Roles: cliente (titular/miembro), contador, contador líder y administración." />
      <Card>
        <ul className="divide-y divide-line">
          {users.map((u) => (
            <li key={u.id} className="flex items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{u.full_name}</p>
                <p className="text-xs text-ink-subtle">{u.email}</p>
              </div>
              {u.is_lead ? <Badge tone="info">Líder</Badge> : null}
              <Badge tone={KIND[u.kind].tone}>{KIND[u.kind].label}</Badge>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
