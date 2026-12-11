import { PortalShell } from "@/components/portal-shell";
import { requireKind } from "@/lib/me";

export default async function AccountantLayout({ children }: { children: React.ReactNode }) {
  const { me } = await requireKind("accountant");
  return (
    <PortalShell home="/contador" title={me.user.full_name} subtitle="Portal contador · FyR"
      tabs={[
        { href: "/contador", label: "Cartera", exact: true },
        { href: "/contador/cola", label: "Cola de revisión" },
      ]}>
      {children}
    </PortalShell>
  );
}
