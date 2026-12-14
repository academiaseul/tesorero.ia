import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal-shell";
import { requireKind } from "@/lib/me";

const PLAN_LABEL: Record<string, string> = { esencial: "Esencial", pyme: "Pyme", pyme_plus: "Pyme Plus" };

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const { me, tenantId } = await requireKind("client");
  const tenant = me.tenants.find((t) => t.id === tenantId) ?? me.tenants[0];
  if (!tenant) redirect("/ingresar");
  return (
    <PortalShell
      home="/app"
      title={tenant.legal_name}
      subtitle={`Cuenta demo · ${PLAN_LABEL[tenant.plan] ?? tenant.plan}`}
      tabs={[
        { href: "/app", label: "Resumen", exact: true },
        { href: "/app/movimientos", label: "Movimientos" },
        { href: "/app/documentos", label: "Documentos" },
        { href: "/app/impuestos", label: "Impuestos" },
        { href: "/app/asistente", label: "Asistente IA" },
        { href: "/app/mi-contador", label: "Mi contador" },
      ]}
    >
      {children}
    </PortalShell>
  );
}
