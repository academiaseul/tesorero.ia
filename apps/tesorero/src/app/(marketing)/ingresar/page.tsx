import Link from "next/link";
import { Briefcase, Building2, ShieldCheck } from "lucide-react";
import { Callout, Card, Logo, Typewriter } from "@tesorero/ui";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import { LangSwitch } from "@/components/lang-switch";
import { getLocale } from "@/lib/locale";
import { demoLogin } from "../../actions";
import { MESSAGES } from "./messages";

export async function generateMetadata() {
  const t = MESSAGES[await getLocale()];
  return { title: t.metaTitle };
}

const GROUPS: { kind: User["kind"]; icon: typeof Building2 }[] = [
  { kind: "client", icon: Building2 },
  { kind: "accountant", icon: Briefcase },
  { kind: "admin", icon: ShieldCheck },
];

export default async function Ingresar({ searchParams }: { searchParams: Promise<{ expirada?: string }> }) {
  const { expirada } = await searchParams;
  const locale = await getLocale();
  const t = MESSAGES[locale];
  let users: User[] = [];
  let apiDown = false;
  try {
    users = await api<User[]>("/auth/demo-users", { auth: false, tenantId: null });
  } catch {
    apiDown = true;
  }

  return (
    <main id="contenido" className="mx-auto max-w-4xl px-5 py-12">
      <div className="flex items-center justify-between gap-4">
        <Link href="/" aria-label={t.homeLabel}><Logo /></Link>
        <LangSwitch locale={locale} />
      </div>
      <p className="mt-10 font-mono text-xs uppercase tracking-[0.2em] text-mint-700"><Typewriter text={t.eyebrow} cursor="end" /></p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t.title}</h1>
      <p className="mt-2 text-ink-muted">
        {t.lead}
      </p>
      {t.portalsNote ? <p className="mt-1 text-xs text-ink-muted">{t.portalsNote}</p> : null}
      <div className="mt-6 space-y-3">
        {expirada ? <Callout tone="warn">{t.expired}</Callout> : null}
        {apiDown ? <Callout tone="warn" title={t.apiDownTitle}>{t.apiDownBody}</Callout> : null}
      </div>
      <div className="mt-8 space-y-8">
        {GROUPS.map(({ kind, icon: Icon }) => {
          const { title, text } = t.groups[kind];
          const group = users.filter((u) => u.kind === kind);
          if (!group.length) return null;
          return (
            <section key={kind} aria-labelledby={`g-${kind}`}>
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-forest-600" aria-hidden />
                <h2 id={`g-${kind}`} className="font-semibold">{title}</h2>
              </div>
              <p className="mt-1 text-sm text-ink-muted">{text}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {group.map((u) => (
                  <form key={u.id} action={demoLogin.bind(null, u.email)}>
                    <button type="submit" className="w-full text-left">
                      <Card className="flex items-center gap-3 p-4 transition hover:border-forest-600 hover:shadow-[var(--shadow-pop)]">
                        <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-forest-50 text-sm font-semibold text-forest-800">
                          {u.full_name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{u.full_name}{u.is_lead ? t.leadRole : ""}</span>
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
