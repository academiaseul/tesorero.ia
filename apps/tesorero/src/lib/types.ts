export type User = { id: string; email: string; full_name: string; kind: "client" | "accountant" | "admin"; is_lead: boolean };
export type Tenant = {
  id: string; legal_name: string; rut: string; giro: string; plan: string; regimen: string;
  role: string | null; ppm_rate_bp: number; is_synthetic: boolean;
  /** Company data FyR uses with the SII. Phone is display-formatted ("+56 9 1234 5678"). */
  address: string | null; comuna: string | null; city: string | null; phone: string | null;
};
export type Me = { user: User; tenants: Tenant[]; demo_mode: boolean; today: string };
export type TenantDetail = Tenant & { accountant: User | null };
export type Movement = {
  id: string; kind: "income" | "expense"; doc_type: string; doc_type_label: string; folio: string | null;
  counterparty_name: string; counterparty_rut: string | null; description: string; category: string;
  category_label: string; issue_date: string; period: string; net_amount: number; exempt_amount: number;
  iva_amount: number; total_amount: number; source: string;
};
export type Summary = {
  period: string; income: number; expense: number; result: number; movement_count: number;
  pending_documents: number; expense_by_category: { category: string; label: string; amount: number }[];
  series: { period: string; income: number; expense: number }[];
};
export type F29Line = { code: string; label: string; amount: number; explanation: string; sources: string[] };
export type F29 = {
  id: string; period: string; status: "borrador" | "en_revision" | "aprobado" | "declarado";
  rule_version: string; input_hash: string; lines: F29Line[]; validated_rules: boolean;
  total_to_pay: number; carryover_out: number; reviewer_comment: string | null;
  approved_by: string | null; approved_at: string | null; filed_folio: string | null;
  updated_at: string; is_stale: boolean;
};
export type Doc = {
  id: string; filename: string; content_type: string; size_bytes: number; category: string;
  category_label: string; period: string; status: string; created_at: string;
};
export type Catalog = {
  doc_types: { value: string; kind: string; label: string; iva: boolean }[];
  categories: { value: string; label: string }[];
};
export type CarteraRow = Tenant & {
  f29_status: string | null; f29_total: number | null; pending_documents: number; income: number;
  light: "verde" | "amarillo" | "rojo";
};
export type AuditEntry = {
  id: string; tenant: string | null; actor: string; action: string; entity: string;
  entity_id: string | null; data: Record<string, unknown>; created_at: string;
};
