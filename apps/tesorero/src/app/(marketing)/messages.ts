import type { Dict } from "@/lib/i18n";
import { PLAN_TEXT } from "@/lib/plans";

type Item = { title: string; text: string };
type SecurityItem = Item & { tag: string };

type LandingMessages = {
  metaTitle: string;
  metaDescription: string;
  heroBadge: string;
  heroEyebrow: string;
  heroTitle: readonly [string, string];
  heroLead: string;
  ctaStart: string;
  ctaDemo: string;
  strip: { topics: string; fromPrice: (price: string) => string; isolated: string };
  pillars: Record<"taxes" | "assistant" | "accountant", Item>;
  product: { eyebrow: string; title: string; lead: string };
  how: { eyebrow: string; title: string };
  steps: Record<"sync" | "ai" | "review", Item>;
  security: { title: string; lead: string };
  securityItems: Record<"isolation" | "credentials" | "readOnly" | "audit" | "control" | "privacy", SecurityItem>;
  vision: { eyebrow: string; title: readonly [string, string]; lead: string; items: readonly [string, string, string]; dragHint: string };
  cta: { title: string; lead: (price: string) => string; quote: string; plans: string };
  preview: {
    month: string;
    status: string;
    income: string;
    expenses: string;
    result: string;
    note: readonly [string, string];
  };
  sealSubtitle: string;
};

export const MESSAGES = {
  es: {
    metaTitle: "Tesorero.ai · Contabilidad simplificada",
    metaDescription: "Gestiona tus ingresos, gastos e impuestos en un solo lugar, con inteligencia artificial y el respaldo de contadores expertos.",
    heroBadge: "Seguridad y privacidad para tu empresa",
    heroEyebrow: "Contabilidad simplificada · Chile",
    heroTitle: ["Dedícate a crecer.", "Nosotros a tus números."],
    heroLead: "Ingresos, gastos e impuestos en un solo lugar, con inteligencia artificial y la firma de contadores expertos de FyR.",
    ctaStart: "Comienza tu contabilidad",
    ctaDemo: "Ver la demo",
    strip: {
      topics: "F29 · IVA · Honorarios",
      fromPrice: (price: string) => `Desde ${price} / mes · Cotizar`,
      isolated: "Datos aislados por empresa",
    },
    pillars: {
      taxes: { title: "Impuestos", text: "Tu F29 preparado cada mes, explicado en simple." },
      assistant: { title: "Asistente IA", text: "Pregunta cuánto vendiste o cuánto IVA pagas, a cualquier hora." },
      accountant: { title: "Tu contador", text: "Un profesional de FyR revisa y aprueba todo." },
    },
    product: {
      eyebrow: "Tu negocio en una pantalla",
      title: "Claridad mensual, sin planillas.",
      lead: "Ves cuánto vendiste, cuánto gastaste y cuánto pagarás de impuestos, explicado en simple y revisado por tu contador.",
    },
    how: {
      eyebrow: "Cómo funciona",
      title: "Del documento suelto a tus impuestos al día, sin digitar.",
    },
    steps: {
      sync: {
        title: "Tus documentos llegan solos",
        // Sync is not part of Esencial: it starts at the Pyme plan (see PLAN_TEXT).
        text: `Sincronizamos tus facturas y boletas (desde el plan ${PLAN_TEXT.es.pyme.name}), y subes lo que falte desde el celular.`,
      },
      ai: { title: "La IA ordena y prepara", text: "Clasificamos tus movimientos y armamos el borrador de tus impuestos del mes." },
      review: { title: "Tu contador revisa y aprueba", text: "Un profesional de FyR valida cada cifra y presenta tu F29 en el SII con tu autorización, fuera de Tesorero.ai. Siempre." },
    },
    security: {
      title: "Seguridad y privacidad para tu empresa.",
      lead: "Tesorero.ai combina la experiencia de FyR Consultores y Auditores con tecnología que elimina la digitación. Tu información se trata con el mismo criterio que una auditoría.",
    },
    securityItems: {
      isolation: {
        tag: "Aislamiento", title: "Cada empresa, separada en la base de datos",
        text: "La separación la impone la propia base de datos, no solo la aplicación. Ni la administración de la plataforma puede ver tus libros.",
      },
      credentials: {
        tag: "Credenciales", title: "Nunca pedimos tus claves",
        text: "No solicitamos tu clave tributaria del SII, Clave Única ni datos de acceso bancario.",
      },
      readOnly: {
        tag: "Solo lectura", title: "Integraciones que solo leen",
        text: "Las conexiones traen tus documentos, pero ninguna puede declarar, firmar ni pagar en tu nombre.",
      },
      audit: {
        tag: "Trazabilidad", title: "Registro que no se puede borrar",
        text: "Cada acceso y aprobación queda registrado: quién, qué y cuándo. El registro no se puede editar ni eliminar.",
      },
      control: {
        tag: "Control profesional", title: "La IA propone, FyR decide",
        text: "Cada cifra sale de un motor de cálculo verificable y un contador de FyR la aprueba antes de declarar.",
      },
      // Data-subject flows (export/delete) are planned, not built: see docs/LIMITATIONS.md.
      privacy: {
        tag: "Privacidad", title: "Privacidad desde el diseño; adecuación a la Ley 21.719 en curso",
        text: "Acceso mínimo necesario y tus datos usados solo para tu contabilidad. Las opciones para exportar o eliminar tus datos están planificadas, pero aún no disponibles.",
      },
    },
    vision: {
      eyebrow: "Nuestra visión · 2027–2030",
      title: ["Hecho en Chile.", "Pensado para el mundo."],
      lead: "Transformar la contabilidad y la gestión financiera combinando excelencia profesional, inteligencia artificial y tecnología de clase mundial.",
      items: ["Excelencia profesional", "Tecnología nativa en IA", "Escalabilidad global"],
      dragHint: "Arrastra para girar · Santiago al mundo",
    },
    cta: {
      title: "Ordena tu contabilidad este mes.",
      lead: (price: string) =>
        `Plan ${PLAN_TEXT.es.esencial.name} desde ${price} al mes, exento de IVA. Arma tu cotización en un minuto.`,
      quote: "Cotiza en línea",
      plans: "Ver planes",
    },
    preview: {
      month: "Diciembre 2026",
      status: "F29 al día",
      income: "Ingresos",
      expenses: "Gastos",
      result: "Resultado",
      note: ["Para noviembre, tu F29 estimado es ", ". María, tu contadora, ya lo está revisando."],
    },
    sealSubtitle: "Supervisión profesional de cada cierre",
  },
  en: {
    metaTitle: "Tesorero.ai · Simplified accounting",
    metaDescription: "Manage your income, expenses and taxes in one place, with artificial intelligence and the backing of expert accountants.",
    heroBadge: "Security and privacy for your business",
    heroEyebrow: "Simplified accounting · Chile",
    heroTitle: ["You focus on growing.", "We take care of your numbers."],
    heroLead: "Income, expenses and taxes in one place, with artificial intelligence and the sign-off of FyR's expert accountants.",
    ctaStart: "Get started with your accounting",
    ctaDemo: "See the demo",
    strip: {
      topics: "F29 (monthly VAT return) · VAT · Fee receipts",
      fromPrice: (price: string) => `From ${price} / month (UF: Chile's inflation-indexed unit) · Get a quote`,
      isolated: "Data isolated per company",
    },
    pillars: {
      taxes: { title: "Taxes", text: "Your F29 prepared every month, explained in plain language." },
      assistant: { title: "AI assistant", text: "Ask how much you sold or how much VAT you pay, at any time." },
      accountant: { title: "Your accountant", text: "A FyR professional reviews and approves everything." },
    },
    product: {
      eyebrow: "Your business on one screen",
      title: "Monthly clarity, no spreadsheets.",
      lead: "See how much you sold, how much you spent and how much tax you will pay, explained in plain language and reviewed by your accountant.",
    },
    how: {
      eyebrow: "How it works",
      title: "From loose documents to up-to-date taxes, with no data entry.",
    },
    steps: {
      sync: {
        title: "Your documents arrive on their own",
        text: `We sync your invoices and receipts (on the ${PLAN_TEXT.en.pyme.name} plan and above), and you upload anything missing from your phone.`,
      },
      ai: { title: "AI sorts and prepares", text: "We classify your transactions and put together a draft of your taxes for the month." },
      review: { title: "Your accountant reviews and approves", text: "A FyR professional checks every figure and files your F29 with the SII on your behalf, outside Tesorero.ai. Always." },
    },
    security: {
      title: "Security and privacy for your business.",
      lead: "Tesorero.ai combines the experience of FyR Consultores y Auditores with technology that removes manual data entry. Your information is handled with the same rigor as an audit.",
    },
    securityItems: {
      isolation: {
        tag: "Isolation", title: "Each company kept separate in the database",
        text: "The separation is enforced by the database itself, not only by the application. Not even the platform's administrators can see your books.",
      },
      credentials: {
        tag: "Credentials", title: "We never ask for your passwords",
        text: "We do not ask for your tax password for the SII (Chile's tax authority), your Clave Única (Chile's government login) or your bank login details.",
      },
      readOnly: {
        tag: "Read-only", title: "Integrations that only read",
        text: "The connections bring in your documents, but none of them can file, sign or pay on your behalf.",
      },
      audit: {
        tag: "Traceability", title: "A log that cannot be erased",
        text: "Every access and approval is recorded: who, what and when. The log cannot be edited or deleted.",
      },
      control: {
        tag: "Professional control", title: "AI proposes, FyR decides",
        text: "Every figure comes from a verifiable calculation engine, and a FyR accountant approves it before filing.",
      },
      privacy: {
        tag: "Privacy", title: "Privacy by design; Ley 21.719 (Chile's data protection law) compliance in progress",
        text: "Access is limited to what is necessary, and your data is used only for your accounting. Options to export or delete your data are planned, but not yet available.",
      },
    },
    vision: {
      eyebrow: "Our vision · 2027–2030",
      title: ["Made in Chile.", "Designed for the world."],
      lead: "To transform accounting and financial management by combining professional excellence, artificial intelligence and world-class technology.",
      items: ["Professional excellence", "AI-native technology", "Global scalability"],
      dragHint: "Drag to spin · From Santiago to the world",
    },
    cta: {
      title: "Get your accounting in order this month.",
      lead: (price: string) =>
        `${PLAN_TEXT.en.esencial.name} plan from ${price} a month, VAT-exempt. Build your quote in a minute.`,
      quote: "Get a quote online",
      plans: "See plans",
    },
    preview: {
      month: "December 2026",
      status: "F29 up to date",
      income: "Income",
      expenses: "Expenses",
      result: "Net result",
      note: ["Your estimated F29 for November is ", ". María, your accountant, is already reviewing it."],
    },
    sealSubtitle: "Professional supervision of every accounting close",
  },
} satisfies Dict<LandingMessages>;
