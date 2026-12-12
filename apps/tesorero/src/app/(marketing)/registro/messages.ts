import type { Dict } from "@/lib/i18n";
import { MIN_CONTRACT_MONTHS } from "@/lib/quote";

type RegistroMessages = {
  metaTitle: string;
  backHome: string;
  tagline: string;
  steps: readonly [string, string, string];
  prototype: string;
  title: string;
  lead: string;
  noSii: string;
  quoteQuestion: string;
  quoteLink: string;
  form: {
    planLegend: string;
    perMonth: string;
    minTerm: string;
    /** Explains UF where the visitor may not know it; null where it needs no explanation. */
    ufNote: string | null;
    legalName: string;
    legalNamePlaceholder: string;
    rut: string;
    rutHint: string;
    rutError: string;
    giro: string;
    giroPlaceholder: string;
    fullName: string;
    email: string;
    emailPlaceholder: string;
    acceptBefore: string;
    acceptStrong: string;
    acceptAfter: string;
    submit: string;
    submitting: string;
  };
};

export const MESSAGES = {
  es: {
    metaTitle: "Crear cuenta",
    backHome: "Volver al inicio",
    tagline: "Tu contabilidad, ordenada desde el primer mes.",
    steps: ["Datos de tu empresa", "Asignamos tu contador FyR", "Revisas tu primer resumen"],
    prototype: "Prototipo con datos ficticios.",
    title: "Crea tu cuenta",
    lead: "Solo necesitamos los datos básicos de tu empresa.",
    noSii: "No pedimos tu clave del SII.",
    quoteQuestion: "¿Quieres saber cuánto pagarás?",
    quoteLink: "Arma tu cotización",
    form: {
      planLegend: "Plan",
      perMonth: "/mes",
      minTerm: `Contratación mínima ${MIN_CONTRACT_MONTHS} meses`,
      ufNote: null,
      legalName: "Razón social",
      legalNamePlaceholder: "Mi Empresa Demo SpA",
      rut: "RUT de la empresa",
      rutHint: "Usa un RUT ficticio (ej. 76.xxx.xxx-x)",
      rutError: "El dígito verificador no coincide",
      giro: "Giro",
      giroPlaceholder: "Servicios de consultoría",
      fullName: "Tu nombre",
      email: "Correo",
      emailPlaceholder: "tu@empresa.demo",
      acceptBefore: "Entiendo que este es un prototipo y que solo debo ingresar ",
      acceptStrong: "datos ficticios",
      acceptAfter: ".",
      submit: "Crear cuenta",
      submitting: "Creando tu cuenta…",
    },
  },
  en: {
    metaTitle: "Create account",
    backHome: "Back to home",
    tagline: "Your accounting, in order from the first month.",
    steps: ["Your company details", "We assign your FyR accountant", "You review your first summary"],
    prototype: "Prototype with fictitious data.",
    title: "Create your account",
    lead: "We only need your company's basic details.",
    noSii: "We don't ask for your SII password (the SII is Chile's tax authority).",
    quoteQuestion: "Want to know how much you will pay?",
    quoteLink: "Build your quote",
    form: {
      planLegend: "Plan",
      perMonth: "/month",
      minTerm: `${MIN_CONTRACT_MONTHS}-month minimum term`,
      ufNote: "Prices in UF, Chile's inflation-indexed unit.",
      legalName: "Company name",
      // Synthetic demo company name: kept as is.
      legalNamePlaceholder: "Mi Empresa Demo SpA",
      rut: "Company RUT (tax ID)",
      rutHint: "Use a fictitious RUT (e.g. 76.xxx.xxx-x)",
      rutError: "The check digit doesn't match",
      giro: "Business activity",
      giroPlaceholder: "Consulting services",
      fullName: "Your name",
      email: "Email",
      emailPlaceholder: "you@company.demo",
      acceptBefore: "I understand that this is a prototype and that I should only enter ",
      acceptStrong: "fictitious data",
      acceptAfter: ".",
      submit: "Create account",
      submitting: "Creating your account…",
    },
  },
} satisfies Dict<RegistroMessages>;
