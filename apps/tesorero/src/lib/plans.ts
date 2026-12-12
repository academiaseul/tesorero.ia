import type { Dict } from "./i18n";
import { MAX_ANNUAL_SALES_UF, MIN_CONTRACT_MONTHS } from "./quote";

/**
 * Esencial = FyR's "Plan Contabilidad Simplificada" (1,50 UF/mes, exento de IVA; see docs/COTIZADOR.md).
 * Pyme and Pyme Plus are placeholders pending commercial definition (price and IVA treatment).
 * Ids are the values the API accepts.
 */
export const PLANS = [
  { id: "esencial", uf: 1.5, vatExempt: true, quote: true, featured: false },
  { id: "pyme", uf: 3, vatExempt: false, quote: false, featured: true },
  { id: "pyme_plus", uf: 5, vatExempt: false, quote: false, featured: false },
] as const;

export type PlanId = (typeof PLANS)[number]["id"];

type PlanText = { name: string; audience: string; features: readonly string[]; priceNote: string; terms: readonly string[] };

export const PLAN_TEXT: Dict<Record<PlanId, PlanText>> = {
  es: {
    esencial: {
      name: "Esencial",
      audience: "Plan Contabilidad Simplificada de FyR, para emprendimientos que recién parten",
      features: [
        "F29 (IVA mensual) preparado y declarado por FyR, fuera de Tesorero.ai",
        "Registro de Compras y Ventas y boletas de honorarios",
        "Asesoría contable y tributaria permanente",
        "Portal Tesorero.ai con asistente IA",
      ],
      priceNote: "al mes · exento de IVA",
      terms: [
        "Contabilidad simplificada",
        `Ventas hasta UF ${MAX_ANNUAL_SALES_UF.toLocaleString("es-CL")} al año`,
        `Contratación mínima ${MIN_CONTRACT_MONTHS} meses`,
      ],
    },
    pyme: {
      name: "Pyme",
      audience: "Pymes con movimiento mensual constante",
      features: ["Todo lo de Esencial", "Sincronización de documentos tributarios", "Gestión documental", "Contador asignado con respuesta en 24 h hábiles"],
      priceNote: "al mes · valor referencial, IVA por definir",
      terms: [],
    },
    pyme_plus: {
      name: "Pyme Plus",
      audience: "Empresas con más volumen o varias líneas de negocio",
      features: ["Todo lo de Pyme", "Reunión mensual de cierre", "Reportes para socios", "Prioridad en urgencias SII"],
      priceNote: "al mes · valor referencial, IVA por definir",
      terms: [],
    },
  },
  en: {
    esencial: {
      name: "Essential",
      audience: "FyR's Simplified Accounting Plan, for businesses just getting started",
      features: [
        "Monthly VAT return (F29) prepared and filed by FyR, outside Tesorero.ai",
        "Purchase and Sales Register and fee receipts (boletas de honorarios)",
        "Ongoing accounting and tax advice",
        "Tesorero.ai portal with AI assistant",
      ],
      priceNote: "per month · VAT-exempt",
      terms: [
        "Simplified accounting regime",
        `Sales up to UF ${MAX_ANNUAL_SALES_UF.toLocaleString("en-US")} a year`,
        `${MIN_CONTRACT_MONTHS}-month minimum term`,
      ],
    },
    pyme: {
      name: "SME",
      audience: "Small businesses with steady monthly activity",
      features: ["Everything in Essential", "Tax document sync", "Document management", "Dedicated accountant, reply within 24 business hours"],
      priceNote: "per month · indicative price, VAT to be confirmed",
      terms: [],
    },
    pyme_plus: {
      name: "SME Plus",
      audience: "Companies with more volume or several business lines",
      features: ["Everything in SME", "Monthly closing meeting", "Reports for partners", "Priority on urgent SII matters"],
      priceNote: "per month · indicative price, VAT to be confirmed",
      terms: [],
    },
  },
};
