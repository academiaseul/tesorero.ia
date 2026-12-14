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
    companyLegend: string;
    companyHint: string;
    legalName: string;
    legalNamePlaceholder: string;
    legalNameError: string;
    rut: string;
    rutHint: string;
    rutError: string;
    giro: string;
    giroPlaceholder: string;
    giroError: string;
    address: string;
    addressPlaceholder: string;
    addressError: string;
    comuna: string;
    comunaPlaceholder: string;
    comunaError: string;
    city: string;
    cityPlaceholder: string;
    cityError: string;
    phone: string;
    phoneHint: string;
    phoneError: string;
    contactLegend: string;
    fullName: string;
    fullNameError: string;
    email: string;
    emailPlaceholder: string;
    emailError: string;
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
      companyLegend: "Datos de la empresa para el SII",
      companyHint: "FyR los usa para preparar la información de tu empresa ante el SII. En esta demo, ingresa solo datos ficticios.",
      legalName: "Razón social",
      legalNamePlaceholder: "Mi Empresa Demo SpA",
      legalNameError: "La razón social debe tener al menos 3 caracteres",
      rut: "RUT de la empresa",
      rutHint: "Usa un RUT ficticio (ej. 76.xxx.xxx-x)",
      rutError: "El dígito verificador no coincide",
      giro: "Giro",
      giroPlaceholder: "Servicios de consultoría",
      giroError: "El giro debe tener al menos 3 caracteres",
      address: "Dirección",
      addressPlaceholder: "Av. Ficticia 1234, Oficina 56",
      addressError: "Ingresa la dirección",
      comuna: "Comuna",
      comunaPlaceholder: "Providencia",
      comunaError: "Ingresa la comuna",
      city: "Ciudad",
      cityPlaceholder: "Santiago",
      cityError: "Ingresa la ciudad",
      phone: "Celular (opcional)",
      phoneHint: "Un celular chileno, también ficticio.",
      phoneError: "Celular inválido: usa el formato +56 9 1234 5678",
      contactLegend: "Contacto",
      fullName: "Nombre de contacto",
      fullNameError: "El nombre de contacto debe tener al menos 3 caracteres",
      email: "Correo",
      emailPlaceholder: "tu@empresa.demo",
      emailError: "Revisa el correo: debe tener el formato nombre@dominio.cl",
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
      companyLegend: "Company details for the SII",
      companyHint: "FyR uses them to prepare your company's information with the SII. In this demo, enter fictitious data only.",
      legalName: "Company name",
      // Synthetic demo company name: kept as is.
      legalNamePlaceholder: "Mi Empresa Demo SpA",
      legalNameError: "The company name must be at least 3 characters",
      rut: "Company RUT (tax ID)",
      rutHint: "Use a fictitious RUT (e.g. 76.xxx.xxx-x)",
      rutError: "The check digit doesn't match",
      giro: "Business activity",
      giroPlaceholder: "Consulting services",
      giroError: "The business activity must be at least 3 characters",
      address: "Address",
      // Synthetic street name: kept in Spanish, as it would appear in Chile.
      addressPlaceholder: "Av. Ficticia 1234, Oficina 56",
      addressError: "Enter the address",
      comuna: "Comuna (municipality)",
      comunaPlaceholder: "Providencia",
      comunaError: "Enter the comuna",
      city: "City",
      cityPlaceholder: "Santiago",
      cityError: "Enter the city",
      phone: "Mobile (optional)",
      phoneHint: "A Chilean mobile number, also fictitious.",
      phoneError: "Invalid mobile number: use the format +56 9 1234 5678",
      contactLegend: "Contact",
      fullName: "Contact name",
      fullNameError: "The contact name must be at least 3 characters",
      email: "Email",
      emailPlaceholder: "you@company.demo",
      emailError: "Check the email: it should look like name@domain.com",
      acceptBefore: "I understand that this is a prototype and that I should only enter ",
      acceptStrong: "fictitious data",
      acceptAfter: ".",
      submit: "Create account",
      submitting: "Creating your account…",
    },
  },
} satisfies Dict<RegistroMessages>;
