import Link from "next/link";
import { Briefcase, Building2, ShieldCheck } from "lucide-react";
import { Callout, Card, Logo, Typewriter } from "@tesorero/ui";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import { demoLogin } from "../../actions";

export const metadata = { title: "Ingresar" };

const GROUPS: { kind: User["kind"]; title: string; text: string; icon: typeof Building2 }[] = [
  { kind: "client", title: "Clientes", text: "Portal de la empresa: resumen, movimientos, impuestos y asistente.", icon: Building2 },
  { kind: "accountant", title: "Contadores FyR", text: "Cartera de clientes, cola de revisión y aprobación del F29.", icon: Briefcase },
  { kind: "admin", title: "Administración", text: "Empresas, usuarios, asignaciones, integraciones y auditoría.", icon: ShieldCheck },
];

export default async function Ingresar({ searchParams }: { searchParams: Promise<{ expirada?: string }> }) {
  const { expirada } = await searchParams;
  let users: User[] = [];
  let apiDown = false;
  try {
    users = await api<User[]>("/auth/demo-users", { auth: false, tenantId: null });
  } catch {
    apiDown = true;
  }

  return (
    <main id="contenido" className="mx-auto max-w-4xl px-5 py-12">
      <Link href="/" aria-label="Volver al inicio"><Logo /></Link>
      <p className="mt-10 font-mono text-xs uppercase tracking-[0.2em] text-mint-700"><Typewriter text="Demo · Datos ficticios" cursor="end" /></p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight"><Typewriter text="Ingresa a la demo" delay={300} speed={40} /></h1>
      <p className="mt-2 text-ink-muted">
        <Typewriter text="Elige un perfil ficticio. En la demo no hay contraseñas, y nunca se piden claves del SII ni datos bancarios." delay={800} speed={14} />
      </p>
      <div className="mt-6 space-y-3">
        {expirada ? <Callout tone="warn">Tu sesión expiró. Vuelve a ingresar.</Callout> : null}
        {apiDown ? <Callout tone="warn" title="No pudimos conectar con el servidor">Inicia la API (ver README) y recarga esta página.</Callout> : null}
      </div>
      <div className="mt-8 space-y-8">
        {GROUPS.map(({ kind, title, text, icon: Icon }, i) => {
          const group = users.filter((u) => u.kind === kind);
          if (!group.length) return null;
          return (
            <section key={kind} aria-labelledby={`g-${kind}`}>
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-forest-600" aria-hidden />
                <h2 id={`g-${kind}`} className="font-semibold"><Typewriter text={title} delay={i * 250} speed={35} /></h2>
              </div>
              <p className="mt-1 text-sm text-ink-muted"><Typewriter text={text} delay={i * 250 + 300} speed={14} /></p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {group.map((u) => (
                  <form key={u.id} action={demoLogin.bind(null, u.email)}>
                    <button type="submit" className="w-full text-left">
                      <Card className="flex items-center gap-3 p-4 transition hover:border-forest-600 hover:shadow-[var(--shadow-pop)]">
                        <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-forest-50 text-sm font-semibold text-forest-800">
                          {u.full_name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{u.full_name}{u.is_lead ? " · Socia líder" : ""}</span>
                          <span className="block truncate text-sm text-ink-subtle">{u.email}</span>
                        </span>
                      </Card>
                    </button>
                  </form>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
