import type { Dict } from "@/lib/i18n";

type PlanesMessages = {
  metaTitle: string;
  eyebrow: string;
  title: string;
  lead: string;
  featured: string;
  termsLabel: (plan: string) => string;
  choose: (plan: string) => string;
  quoteLink: string;
  prototypeNote: string;
  quoteBlock: { eyebrow: string; title: string; lead: string; cta: string };
};

export const MESSAGES = {
  es: {
    metaTitle: "Planes",
    eyebrow: "Planes",
    title: "Un plan para cada etapa de tu negocio",
    lead: "Todos incluyen la revisión de un contador de FyR. Valores mensuales en UF.",
    featured: "Más elegido",
    termsLabel: (plan: string) => `Condiciones del plan ${plan}`,
    choose: (plan: string) => `Elegir ${plan}`,
    quoteLink: "Agrega remuneraciones u otros servicios: cotiza en línea",
    prototypeNote: "Prototipo: los valores de los planes Pyme y Pyme Plus son referenciales y están pendientes de definición comercial.",
    quoteBlock: {
      eyebrow: "Cotizador FyR",
      title: "¿Tienes trabajadores o necesitas un trámite?",
      lead: "Para el plan Esencial (Plan Contabilidad Simplificada): suma remuneraciones, Previred, F22, finiquitos y más. Ves el total al instante.",
      cta: "Armar mi cotización",
    },
  },
  en: {
    metaTitle: "Plans",
    eyebrow: "Plans",
    title: "A plan for every stage of your business",
    lead: "All plans include a review by a FyR accountant. Monthly prices in UF (Chile's inflation-indexed unit).",
    featured: "Most popular",
    termsLabel: (plan: string) => `${plan} plan terms`,
    choose: (plan: string) => `Choose ${plan}`,
    quoteLink: "Add payroll or other services: get a quote online",
    prototypeNote: "Prototype: prices for the SME and SME Plus plans are indicative and pending a commercial decision.",
    quoteBlock: {
      eyebrow: "FyR quote builder",
      title: "Do you have employees or need some paperwork done?",
      lead: "For the Essential plan (Simplified Accounting Plan): add payroll, Previred (social security contributions), F22 (annual income tax return), severance settlements and more. You'll see the total instantly.",
      cta: "Build my quote",
    },
  },
} satisfies Dict<PlanesMessages>;
