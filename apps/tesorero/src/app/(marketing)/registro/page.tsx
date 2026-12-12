import Link from "next/link";
import { Logo } from "@tesorero/ui";
import { PLANS, type PlanId } from "@/lib/plans";
import { RegisterForm } from "./register-form";

export const metadata = { title: "Crear cuenta" };

export default async function Registro({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan } = await searchParams;
  const initial = (PLANS.some((p) => p.id === plan) ? plan : "pyme") as PlanId;
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.2fr]">
      <aside className="hidden bg-forest-900 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <Link href="/" aria-label="Volver al inicio"><Logo inverted /></Link>
        <div>
          <p className="text-3xl font-semibold leading-tight tracking-tight">Tu contabilidad, ordenada desde el primer mes.</p>
          <ol className="mt-8 space-y-4 text-sm text-forest-100/90">
            <li><span className="font-semibold text-mint-500">1.</span> Datos de tu empresa</li>
            <li><span className="font-semibold text-mint-500">2.</span> Asignamos tu contador FyR</li>
            <li><span className="font-semibold text-mint-500">3.</span> Revisas tu primer resumen</li>
          </ol>
        </div>
        <p className="text-xs text-forest-100/60">Prototipo con datos ficticios.</p>
      </aside>
      <main id="contenido" className="px-5 py-10 sm:px-10">
        <div className="mx-auto max-w-lg">
          <Link href="/" className="lg:hidden" aria-label="Volver al inicio"><Logo /></Link>
          <h1 className="mt-8 text-3xl font-semibold tracking-tight lg:mt-0">Crea tu cuenta</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Solo necesitamos los datos básicos de tu empresa. <strong>No pedimos tu clave del SII.</strong>
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            ¿Quieres saber cuánto pagarás? <Link href="/cotizador" className="font-medium text-forest-700 underline underline-offset-4">Arma tu cotización</Link>.
          </p>
          <RegisterForm initialPlan={initial} />
        </div>
      </main>
    </div>
  );
}
