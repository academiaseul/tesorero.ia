/** Prototype pricing. Only "desde 1,5 UF" is a confirmed brief value; the rest are placeholders pending commercial definition. */
export const PLANS = [
  {
    id: "esencial", name: "Esencial", uf: 1.5, audience: "Independientes y emprendimientos que recién parten",
    features: ["Registro de ingresos y gastos", "Borrador mensual de F29", "Asistente IA", "Revisión de tu contador FyR"],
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
