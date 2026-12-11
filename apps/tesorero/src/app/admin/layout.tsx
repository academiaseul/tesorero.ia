import { PortalShell } from "@/components/portal-shell";
import { requireKind } from "@/lib/me";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { me } = await requireKind("admin");
  return (
    <PortalShell home="/admin" title={me.user.full_name} subtitle="Administración de la plataforma"
      tabs={[
        { href: "/admin", label: "Empresas", exact: true },
        { href: "/admin/usuarios", label: "Usuarios" },
        { href: "/admin/integraciones", label: "Integraciones" },
        { href: "/admin/auditoria", label: "Auditoría" },
      ]}>
      {children}
    </PortalShell>
  );
}
