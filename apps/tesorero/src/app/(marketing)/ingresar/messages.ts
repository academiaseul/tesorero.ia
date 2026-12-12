import type { Dict } from "@/lib/i18n";
import type { User } from "@/lib/types";

type Group = { title: string; text: string };

export const MESSAGES = {
  es: {
    metaTitle: "Ingresar",
    homeLabel: "Volver al inicio",
    eyebrow: "Demo · Datos ficticios",
    title: "Ingresa a la demo",
    lead: "Elige un perfil ficticio. En la demo no hay contraseñas, y nunca se piden claves del SII ni datos bancarios.",
    // The portals behind login are Spanish-only in this release; only English visitors need to be told.
    portalsNote: null as string | null,
    expired: "Tu sesión expiró. Vuelve a ingresar.",
    apiDownTitle: "No pudimos conectar con el servidor",
    apiDownBody: "Inicia la API (ver README) y recarga esta página.",
    leadRole: " · Socia líder",
    groups: {
      client: { title: "Clientes", text: "Portal de la empresa: resumen, movimientos, impuestos y asistente." },
      accountant: { title: "Contadores FyR", text: "Cartera de clientes, cola de revisión y aprobación del F29." },
      admin: { title: "Administración", text: "Empresas, usuarios, asignaciones, integraciones y auditoría." },
    } satisfies Record<User["kind"], Group>,
  },
  en: {
    metaTitle: "Log in",
    homeLabel: "Back to home",
    eyebrow: "Demo · Fictitious data",
    title: "Log in to the demo",
    lead: "Choose a fictitious profile. The demo has no passwords, and it never asks for SII (Chile's tax authority) credentials or bank details.",
    portalsNote: "The demo portals are currently available in Spanish only." as string | null,
    expired: "Your session has expired. Please log in again.",
    apiDownTitle: "We could not connect to the server",
    apiDownBody: "Start the API (see README) and reload this page.",
    leadRole: " · Lead partner",
    groups: {
      client: { title: "Clients", text: "Company portal: overview, transactions, taxes and assistant." },
      accountant: { title: "FyR accountants", text: "Client portfolio, review queue and approval of the F29 (monthly VAT return)." },
      admin: { title: "Administration", text: "Companies, users, assignments, integrations and audit log." },
    } satisfies Record<User["kind"], Group>,
  },
} satisfies Dict<unknown>;
