/**
 * Esencial = FyR's "Plan Contabilidad Simplificada" (1,5 UF/mes, exento de IVA; see docs/COTIZADOR.md).
 * Pyme and Pyme Plus are placeholders pending commercial definition.
 */
export const PLANS = [
  {
    id: "esencial", name: "Esencial", uf: 1.5, vatExempt: true, quote: true,
    audience: "Plan Contabilidad Simplificada de FyR: emprendimientos con ventas hasta UF 1.300 al año",
    features: [
      "Preparación y declaración mensual de IVA (F29), revisada por FyR",
      "Registro de Compras y Ventas y boletas de honorarios",
      "Asesoría contable y tributaria permanente",
      "Portal Tesorero.ai con asistente IA",
    ],
  },
  {
    id: "pyme", name: "Pyme", uf: 3, audience: "Pymes con movimiento mensual constante", featured: true,
    features: ["Todo lo de Esencial", "Sincronización de documentos tributarios", "Gestión documental", "Contador asignado con respuesta en 24 h hábiles"],
  },
  {
    id: "pyme_plus", name: "Pyme Plus", uf: 5, audience: "Empresas con más volumen o varias líneas de negocio",
    features: ["Todo lo de Pyme", "Reunión mensual de cierre", "Reportes para socios", "Prioridad en urgencias SII"],
  },
] as const;

export type PlanId = (typeof PLANS)[number]["id"];
