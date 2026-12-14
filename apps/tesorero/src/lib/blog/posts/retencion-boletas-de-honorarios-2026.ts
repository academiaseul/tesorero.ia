import type { Post } from "../types";

/**
 * Facts checked on 11-12-2026 against the official sources listed in `sources` (SII pages and
 * guides, Ley 21.133 and DL 3.500 on BCN). Review by a FyR accountant is still pending.
 */
export const retencionBoletasDeHonorarios2026: Post = {
  slug: "retencion-boletas-de-honorarios-2026",
  category: "honorarios",
  published: "2026-12-11",
  updated: "2026-12-11",
  readingMinutes: 8,
  review: { status: "pending" },
  sources: [
    {
      title: "Boleta de Honorarios 2026: Nueva Retención del 15.25%",
      url: "https://www.sii.cl/destacados/boletas_honorarios/",
      publisher: "SII",
    },
    {
      title: "¿Cuáles son las tasas de retenciones de honorarios y desde cuándo se aplican?",
      url: "https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_7297.htm",
      publisher: "SII",
    },
    {
      title: "¿Quiénes están obligados a retener el 15,25% cuando pagan honorarios?",
      url: "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_5316.htm",
      publisher: "SII",
    },
    {
      title: "Boleta de Honorarios (Nuevos contribuyentes)",
      url: "https://www.sii.cl/ayudas/nuevos_contribuyentes/boleta-honorarios.html",
      publisher: "SII",
    },
    {
      title: "Instrucciones para llenar el Formulario 29 (F29) de declaración mensual y pago simultáneo de impuestos",
      url: "https://www.sii.cl/servicios_online/instrucciones_f29_20241112.pdf",
      publisher: "SII",
    },
    {
      title: "Guía Práctica de Declaración de Renta 2026",
      url: "https://www.sii.cl/servicios_online/renta/guia_practica_renta_2026.pdf",
      publisher: "SII",
    },
    {
      title: "¿Cuándo debe pagarse el impuesto retenido en una boleta de honorarios?",
      url: "https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_1190.htm",
      publisher: "SII",
    },
    {
      title: "¿Cómo se recuperan los montos retenidos por la emisión de boletas de honorarios?",
      url: "https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_1181.htm",
      publisher: "SII",
    },
    {
      title: "Instrucciones de llenado de formulario Declaración Jurada N° 1879",
      url: "https://www.sii.cl/ayudas/ayudas_por_servicios/renta/2026/instrucciones_dj1879.pdf",
      publisher: "SII",
    },
    {
      title: "Ley 21.133: modifica las normas para la incorporación de los trabajadores independientes a los regímenes de protección social",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=1128420",
      publisher: "BCN",
    },
    {
      title: "Decreto Ley 3.500: establece nuevo sistema de pensiones",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=7147",
      publisher: "BCN",
    },
  ],
  content: {
    es: {
      title: "Retención de boletas de honorarios 2026: 15,25% y cálculo",
      description:
        "La retención de boletas de honorarios en 2026 es 15,25%. Te explicamos quién retiene, cómo se declara en el F29 y cuánto recibes, con un ejemplo.",
      excerpt:
        "En 2026 se retiene el 15,25% de cada boleta de honorarios. Qué financia, quién la paga, cómo va en el F29 y un ejemplo con una boleta de $500.000.",
      body: [
        {
          type: "p",
          text: "Si emites boletas de honorarios o tu empresa las recibe, en 2026 la retención es de **15,25%**. En esta guía, actualizada al 11-12-2026, te explicamos de dónde sale esa tasa, quién la paga, cómo se declara en el F29 y qué pasa con ese dinero en la Operación Renta, con un ejemplo.",
        },
        { type: "h2", id: "que-es-una-boleta-de-honorarios", text: "¿Qué es una boleta de honorarios?" },
        {
          type: "p",
          text: "La **boleta de honorarios** es el documento que emiten las personas que trabajan de forma independiente cuando cobran por un servicio: por ejemplo, una diseñadora, un abogado o un profesor particular. Hoy se emite de forma electrónica en sii.cl o en la app del SII, ingresando con tu RUT y tu Clave Tributaria o Clave Única.",
        },
        {
          type: "p",
          text: "Para emitirla necesitas haber hecho [inicio de actividades](/blog/inicio-de-actividades-sii) en **segunda categoría**, la categoría del impuesto a la renta que agrupa los ingresos del trabajo, como los honorarios.",
        },
        { type: "h2", id: "retencion-boletas-de-honorarios-2026", text: "¿Cuál es la retención de las boletas de honorarios en 2026?" },
        {
          type: "p",
          text: "Durante todo 2026, la retención es de **15,25% del monto bruto** de la boleta. El monto bruto es el total que cobras, antes de descuentos. En 2025 la tasa era 14,5%, así que subió 0,75 puntos el 01-01-2026.",
        },
        {
          type: "p",
          text: "Esta alza no se decide cada año: la fijó la [Ley 21.133](https://www.bcn.cl/leychile/navegar?idNorma=1128420), publicada en el Diario Oficial el 02-02-2019, que incorporó a los trabajadores independientes a la protección social. Sube la retención 0,75 puntos por año desde 2020, con un último salto de 1 punto en 2028. Las tasas por año, según la [tabla del SII](https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_7297.htm), son:",
        },
        {
          type: "ul",
          items: [
            "2020: 10,75%",
            "2021: 11,5%",
            "2022: 12,25%",
            "2023: 13%",
            "2024: 13,75%",
            "2025: 14,5%",
            "**2026: 15,25%**",
            "2027: 16%",
            "2028: 17% (tasa final)",
          ],
        },
        {
          type: "callout",
          tone: "warn",
          title: "Desde el 01-01-2027 la tasa sube a 16%",
          text: "Así lo fija el calendario de la Ley 21.133. Al emitir en sii.cl, el sistema calcula la retención con la tasa vigente; si acordaste con tu cliente un monto líquido fijo, recalcúlalo antes de enero de 2027.",
        },
        { type: "h2", id: "para-que-sirve-la-retencion", text: "¿Para qué sirve la retención?" },
        {
          type: "p",
          text: "La retención no es un impuesto extra: es un **anticipo** que se descuenta de lo que cobras durante el año. Ese dinero se usa para dos cosas: pagar tus **cotizaciones previsionales** —tus aportes obligatorios a salud, pensión y seguros sociales— y tu impuesto anual a la renta. Según el SII, el alza gradual busca que los trabajadores independientes cubran completas esas cotizaciones.",
        },
        {
          type: "p",
          text: "Las cotizaciones se calculan sobre una base anual igual al **80% de tus honorarios brutos del año**, con un mínimo y un tope que fija la ley. El SII las descuenta de tus retenciones y PPM en este orden:",
        },
        {
          type: "ol",
          items: [
            "Seguro de Invalidez y Sobrevivencia (SIS).",
            "Seguro de accidentes del trabajo y enfermedades profesionales.",
            "Seguro para el Acompañamiento de Niños y Niñas (Ley SANNA).",
            "Salud (Fonasa o isapre).",
            "Pensiones: el ahorro en tu cuenta de AFP y la comisión de la AFP.",
            "Saldos de cotizaciones pendientes de años anteriores.",
          ],
        },
        {
          type: "p",
          text: "Hay excepciones. Según el SII, entre otros, no están obligados a cotizar los afiliados a CAPREDENA, DIPRECA o IPS (instituciones del sistema previsional antiguo), ni quienes tuvieron honorarios anuales inferiores a $2.645.000 (umbral de la Operación Renta 2026, por honorarios de 2025). Y si recibes una pensión de vejez o de invalidez total y sigues trabajando, la ley te libera de cotizar para pensiones, pero mantienes la cotización de salud y los seguros de accidentes y SANNA.",
        },
        { type: "h2", id: "quien-paga-la-retencion", text: "¿Quién retiene: la empresa o tú?" },
        { type: "p", text: "Depende de a quién le emites la boleta." },
        { type: "h3", text: "Si tu cliente está obligado a retener" },
        {
          type: "p",
          text: "La Ley sobre Impuesto a la Renta (artículo 74 N° 2) obliga a retener a las personas jurídicas en general —como las sociedades—, a instituciones fiscales, semifiscales y municipalidades, a organismos de administración autónoma y a quienes tienen rentas de primera categoría (las de negocios y empresas) y están obligados a llevar contabilidad. En ese caso, tu cliente te paga el **líquido** (el bruto menos el 15,25%) y es él quien entera la retención al Fisco a través de su F29.",
        },
        { type: "h3", text: "Si tu cliente no está obligado a retener" },
        {
          type: "p",
          text: "Si le prestas servicios a alguien que no está obligado a retener, como una persona natural sin empresa, emites la boleta **sin retención**: recibes el total, pero tú debes declarar y pagar ese 15,25% como **pago provisional mensual (PPM)** —un anticipo de tu impuesto anual— en tu propio F29.",
        },
        { type: "h2", id: "como-se-declara-en-el-f29", text: "¿Cómo se declara la retención en el F29?" },
        {
          type: "p",
          text: "El [F29](/blog/que-es-el-f29) es la declaración mensual donde se informan el IVA, las retenciones y los PPM. Según las instrucciones del SII, la retención de honorarios tiene códigos propios:",
        },
        {
          type: "ul",
          items: [
            "**Código 151:** la empresa anota el monto retenido y lo paga al Fisco el mes siguiente a aquel en que pagó los honorarios.",
            "**Código 152:** el trabajador independiente que emitió boletas sin retención anota ahí su PPM del mes.",
          ],
        },
        {
          type: "p",
          text: "Además, una vez al año la empresa informa sus retenciones al SII en la **Declaración Jurada 1879**, que el SII cruza con lo pagado en el código 151.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Cómo lo hace Tesorero.ai",
          text: "Tesorero.ai prepara un **borrador** del F29 con las retenciones de las boletas que recibe tu empresa. Un contador de FyR valida cada cifra, y la presentación ante el SII la realizan personas fuera de la plataforma (FyR, con tu autorización).",
        },
        { type: "h2", id: "ejemplo-boleta-de-500000", text: "Ejemplo: boleta de $500.000 en 2026" },
        {
          type: "p",
          text: "Camila, diseñadora independiente, emite en noviembre de 2026 una boleta por $500.000 brutos a Comercial Demo SpA, que está obligada a retener:",
        },
        {
          type: "example",
          title: "Boleta de honorarios de $500.000 (2026)",
          rows: [
            { label: "Monto bruto de la boleta", value: "$500.000" },
            { label: "Retención 15,25%", value: "$76.250" },
            { label: "Líquido que recibe Camila", value: "$423.750" },
            { label: "Lo que paga la empresa en su F29 (código 151)", value: "$76.250" },
          ],
          note: "Ejemplo ficticio. Retención: $500.000 × 15,25% = $76.250. Líquido: $500.000 − $76.250 = $423.750. Si la boleta fuera para una persona natural, sin retención, Camila recibiría $500.000 y pagaría ella misma $76.250 como PPM en su F29 (código 152).",
        },
        {
          type: "p",
          text: "¿Acordaste un monto líquido y necesitas saber el bruto? Divide el líquido por 0,8475 (es decir, 1 − 0,1525). Por ejemplo: $423.750 ÷ 0,8475 = $500.000.",
        },
        { type: "h2", id: "que-pasa-en-la-operacion-renta", text: "¿Qué pasa con lo retenido en la Operación Renta?" },
        {
          type: "p",
          text: "Cada abril, en la **Operación Renta** —el proceso anual de la Declaración de Renta (Formulario 22)—, se declaran los ingresos del año anterior junto con sus retenciones y PPM. Las boletas de 2026 se declaran en la Operación Renta 2027.",
        },
        {
          type: "p",
          text: "Primero, con ese dinero se pagan tus cotizaciones: el SII las calcula e informa a la Tesorería General de la República, que transfiere los fondos a las instituciones previsionales. Si queda un saldo, se descuenta de tu **Impuesto Global Complementario** —el impuesto anual y progresivo de las personas: mientras más ganas, mayor es la tasa—. Si sobra, puedes pedir la devolución; si tu impuesto es mayor, pagas la diferencia.",
        },
        {
          type: "p",
          text: "Ojo con la **cobertura total**, la que se aplica si no eliges otra: según el SII, la cotización para pensiones es la diferencia entre tus retenciones y lo que se paga por seguros y salud. En el ejemplo de su guía de la Operación Renta 2026, todo lo retenido se destina a cotizaciones y no queda saldo para devolución.",
        },
        {
          type: "p",
          text: "Al declarar puedes optar por la **cobertura parcial**: salud y pensiones se calculan sobre una parte de la base, que según el SII es el 90% en la Operación Renta 2027 y el 100% en la de 2028. Mientras sea menor al 100%, cotizas menos y puede quedarte saldo a favor, pero tu protección en salud y pensiones es proporcionalmente menor.",
        },
        { type: "h2", id: "ayuda-con-boletas-de-honorarios", text: "¿Necesitas ayuda con las boletas de honorarios?" },
        {
          type: "p",
          text: "Si tu empresa paga honorarios cada mes, o emites boletas y quieres ordenar tus PPM y tu declaración anual, FyR Consultores y Auditores puede ayudarte. [Cotiza tu servicio contable](/cotizador) o revisa los [planes de Tesorero.ai](/planes).",
        },
      ],
      faq: [
        {
          q: "¿Cuánto es la retención de boletas de honorarios en 2026?",
          a: "Es 15,25% del monto bruto, vigente entre el 01-01-2026 y el 31-12-2026. Según el calendario de la Ley 21.133, sube a 16% en 2027 y llega a 17% en 2028.",
        },
        {
          q: "¿Cómo calculo el líquido de una boleta de honorarios en 2026?",
          a: "Multiplica el monto bruto por 0,8475 (100% menos 15,25%). Por ejemplo, una boleta de $500.000 deja un líquido de $423.750, y la retención es de $76.250.",
        },
        {
          q: "Si le emito una boleta a una persona natural, ¿quién paga la retención?",
          a: "Si tu cliente no está obligado a retener, emites la boleta sin retención y tú pagas el 15,25% como PPM en tu F29 (código 152). Las empresas y demás entidades obligadas retienen y pagan en su propio F29 (código 151).",
        },
        {
          q: "¿Me devuelven la retención de las boletas de honorarios?",
          a: "Depende. En la Operación Renta de abril, lo retenido se usa primero para pagar tus cotizaciones previsionales, y lo que quede se descuenta de tu Impuesto Global Complementario: si sobra, recibes una devolución. Con cobertura total, en el ejemplo de la guía del SII todo lo retenido se destina a cotizaciones y no queda devolución; con cobertura parcial cotizas menos y puede quedar saldo a favor.",
        },
        {
          q: "¿En qué código del F29 se declara la retención de honorarios?",
          a: "La empresa que retiene usa el código 151. Si emitiste boletas sin retención, declaras tu PPM en el código 152. Más detalles en nuestra guía sobre [qué es el F29](/blog/que-es-el-f29).",
        },
      ],
    },
    en: {
      title: "Fee receipt withholding in Chile 2026: 15.25% explained",
      description:
        "In 2026, withholding on Chile's boletas de honorarios (fee receipts) is 15.25%. Who withholds it, how it goes in the F29 and a worked example.",
      excerpt:
        "In 2026, 15.25% is withheld from every boleta de honorarios (fee receipt). What it pays for, who pays it, how it goes in the F29, and a CLP 500,000 example.",
      body: [
        {
          type: "p",
          text: "If you issue boletas de honorarios (fee receipts) or your company receives them, the withholding rate in 2026 is **15.25%**. This guide, current as of December 11, 2026, explains where that rate comes from, who pays it, how it is reported in the F29 and what happens to the money in the Operación Renta (annual income tax filing), with an example.",
        },
        { type: "h2", id: "que-es-una-boleta-de-honorarios", text: "What is a boleta de honorarios?" },
        {
          type: "p",
          text: "A **boleta de honorarios** is the document self-employed people issue when they charge for a service: a designer, a lawyer or a private tutor, for example. Today it is issued electronically on sii.cl or in the SII app (the SII is Chile's tax authority), signing in with your RUT (tax ID) and your Clave Tributaria (SII password) or Clave Única (government login).",
        },
        {
          type: "p",
          text: "To issue one, you must first register your [inicio de actividades](/blog/inicio-de-actividades-sii) (start of business activity) in **segunda categoría**, the income tax category that groups earnings from work, such as fees.",
        },
        { type: "h2", id: "retencion-boletas-de-honorarios-2026", text: "What is the withholding rate on fee receipts in 2026?" },
        {
          type: "p",
          text: "Throughout 2026, the withholding is **15.25% of the gross amount** of the receipt. The gross amount is the total you charge, before deductions. In 2025 the rate was 14.5%, so it rose by 0.75 points on January 1, 2026.",
        },
        {
          type: "p",
          text: "This increase is not decided year by year: it was set by [Ley 21.133](https://www.bcn.cl/leychile/navegar?idNorma=1128420) (Law 21,133), published in the Diario Oficial (official gazette) on February 2, 2019, which brought self-employed workers into the social security system. It raises the withholding by 0.75 points a year from 2020, with a final 1-point step in 2028. The rates by year, according to the [SII's table](https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_7297.htm), are:",
        },
        {
          type: "ul",
          items: [
            "2020: 10.75%",
            "2021: 11.5%",
            "2022: 12.25%",
            "2023: 13%",
            "2024: 13.75%",
            "2025: 14.5%",
            "**2026: 15.25%**",
            "2027: 16%",
            "2028: 17% (final rate)",
          ],
        },
        {
          type: "callout",
          tone: "warn",
          title: "From January 1, 2027 the rate rises to 16%",
          text: "That is what the Ley 21.133 schedule sets. When you issue on sii.cl, the system calculates the withholding at the rate in force; if you agreed a fixed net amount with a client, recalculate it before January 2027.",
        },
        { type: "h2", id: "para-que-sirve-la-retencion", text: "What is the withholding for?" },
        {
          type: "p",
          text: "The withholding is not an extra tax: it is an **advance payment** taken from what you charge during the year. That money covers two things: your **cotizaciones previsionales** (mandatory social security contributions for health, pension and social insurance) and your annual income tax. According to the SII, the gradual increase is meant to ensure that self-employed workers cover those contributions in full.",
        },
        {
          type: "p",
          text: "Contributions are calculated on an annual base equal to **80% of your gross fees for the year**, with a minimum and a cap set by law. The SII deducts them from your withholdings and PPMs in this order:",
        },
        {
          type: "ol",
          items: [
            "Disability and survivors' insurance (SIS).",
            "Workplace accident and occupational disease insurance.",
            "Insurance for the care of seriously ill children (Ley SANNA).",
            "Health (Fonasa, the public health fund, or a private isapre).",
            "Pensions: savings in your AFP (pension fund) account plus the AFP's fee.",
            "Unpaid contributions from previous years.",
          ],
        },
        {
          type: "p",
          text: "There are exceptions. According to the SII, among others, members of CAPREDENA, DIPRECA or IPS (older pension schemes) are not required to contribute, nor are people whose annual fees were below CLP 2,645,000 (the threshold in the 2026 Operación Renta, for fees earned in 2025). And if you receive an old-age or total-disability pension and keep working, the law exempts you from pension contributions, but you still pay the health contribution and the accident and SANNA insurance.",
        },
        { type: "h2", id: "quien-paga-la-retencion", text: "Who withholds: the company or you?" },
        { type: "p", text: "It depends on who you issue the receipt to." },
        { type: "h3", text: "If your client is required to withhold" },
        {
          type: "p",
          text: "Chile's Income Tax Law (article 74 No. 2) requires withholding by legal entities in general, such as companies incorporated as sociedades; by state and semi-public institutions, municipalities and autonomous public bodies; and by anyone with primera categoría (business) income who must keep accounting books. In that case, your client pays you the **net amount** (gross minus 15.25%) and pays the withholding to the Treasury through its own F29.",
        },
        { type: "h3", text: "If your client is not required to withhold" },
        {
          type: "p",
          text: "If you provide services to someone who is not required to withhold, such as an individual without a business, you issue the receipt **without withholding**: you receive the full amount, but you must report and pay that 15.25% yourself as a **pago provisional mensual (PPM)** — a monthly advance on your annual tax — in your own F29.",
        },
        { type: "h2", id: "como-se-declara-en-el-f29", text: "How is the withholding reported in the F29?" },
        {
          type: "p",
          text: "The [F29](/blog/que-es-el-f29) is the monthly return where VAT (IVA), withholdings and PPMs are reported. According to the SII's instructions, fee withholding has its own codes:",
        },
        {
          type: "ul",
          items: [
            "**Code 151:** the company enters the amount withheld and pays it to the Treasury in the month after the one in which it paid the fees.",
            "**Code 152:** the self-employed worker who issued receipts without withholding enters their PPM for the month here.",
          ],
        },
        {
          type: "p",
          text: "In addition, once a year the company reports its withholdings to the SII in the **Declaración Jurada 1879** (an annual information return), which the SII cross-checks against what was paid under code 151.",
        },
        {
          type: "callout",
          tone: "info",
          title: "How Tesorero.ai handles it",
          text: "Tesorero.ai prepares a **draft** F29 with the withholdings on the receipts your company receives. A FyR accountant validates every figure, and the filing with the SII is done by people outside the platform (FyR, with your authorization).",
        },
        { type: "h2", id: "ejemplo-boleta-de-500000", text: "Example: a CLP 500,000 receipt in 2026" },
        {
          type: "p",
          text: "Camila, a self-employed designer, issues a receipt for CLP 500,000 gross in November 2026 to Comercial Demo SpA, which is required to withhold:",
        },
        {
          type: "example",
          title: "CLP 500,000 fee receipt (2026)",
          rows: [
            { label: "Gross amount of the receipt", value: "CLP 500,000" },
            { label: "Withholding at 15.25%", value: "CLP 76,250" },
            { label: "Net amount Camila receives", value: "CLP 423,750" },
            { label: "Amount the company pays in its F29 (code 151)", value: "CLP 76,250" },
          ],
          note: "Fictitious example. Withholding: CLP 500,000 × 15.25% = CLP 76,250. Net: CLP 500,000 − CLP 76,250 = CLP 423,750. If the receipt were issued to an individual, without withholding, Camila would receive CLP 500,000 and pay CLP 76,250 herself as a PPM in her F29 (code 152).",
        },
        {
          type: "p",
          text: "Agreed on a net amount and need the gross? Divide the net amount by 0.8475 (that is, 1 − 0.1525). For example: CLP 423,750 ÷ 0.8475 = CLP 500,000.",
        },
        { type: "h2", id: "que-pasa-en-la-operacion-renta", text: "What happens to the withholding in the Operación Renta?" },
        {
          type: "p",
          text: "Every April, in the **Operación Renta** — the annual income tax return process (Formulario 22) — you report the previous year's income together with its withholdings and PPMs. Receipts issued in 2026 are reported in the 2027 Operación Renta.",
        },
        {
          type: "p",
          text: "First, that money pays your contributions: the SII calculates them and informs the Tesorería General de la República (the national treasury), which transfers the funds to the social security institutions. Any balance left is credited against your **Impuesto Global Complementario** — the annual progressive income tax on individuals: the more you earn, the higher the rate. If there is money left over, you can claim a refund; if your tax is higher, you pay the difference.",
        },
        {
          type: "p",
          text: "Watch out for **total coverage**, which applies unless you choose otherwise: according to the SII, your pension contribution is the difference between your withholdings and what goes to insurance and health. In the example in its 2026 Operación Renta guide, everything withheld goes to contributions and there is nothing left to refund.",
        },
        {
          type: "p",
          text: "When filing, you can opt for **partial coverage**: health and pension contributions are calculated on part of the base, which according to the SII is 90% in the 2027 Operación Renta and 100% in the 2028 one. While it is below 100%, you contribute less and may have a balance in your favor, but your health and pension coverage is proportionally lower.",
        },
        { type: "h2", id: "ayuda-con-boletas-de-honorarios", text: "Need help with fee receipts?" },
        {
          type: "p",
          text: "If your company pays fees every month, or you issue receipts and want to keep your PPMs and annual return in order, FyR Consultores y Auditores can help. [Get a quote for accounting services](/cotizador) or see [Tesorero.ai's plans](/planes).",
        },
      ],
      faq: [
        {
          q: "What is the withholding rate on fee receipts in Chile in 2026?",
          a: "It is 15.25% of the gross amount, in force from January 1 to December 31, 2026. Under the Ley 21.133 schedule, it rises to 16% in 2027 and reaches 17% in 2028.",
        },
        {
          q: "How do I calculate the net amount of a fee receipt in 2026?",
          a: "Multiply the gross amount by 0.8475 (100% minus 15.25%). For example, a CLP 500,000 receipt leaves a net amount of CLP 423,750, with CLP 76,250 withheld.",
        },
        {
          q: "If I issue a fee receipt to an individual, who pays the withholding?",
          a: "If your client is not required to withhold, you issue the receipt without withholding and pay the 15.25% yourself as a PPM in your F29 (code 152). Companies and other entities required to withhold do so and pay it in their own F29 (code 151).",
        },
        {
          q: "Do I get the withholding on my fee receipts back?",
          a: "It depends. In the April Operación Renta, the amount withheld first pays your social security contributions, and whatever is left is credited against your Impuesto Global Complementario (annual income tax): if there is money left over, you get a refund. With total coverage, in the SII guide's example everything withheld goes to contributions and there is no refund; with partial coverage you contribute less and may have a balance in your favor.",
        },
        {
          q: "Which F29 code is used for fee withholding?",
          a: "The company that withholds uses code 151. If you issued receipts without withholding, you report your PPM under code 152. More details in our guide to [what the F29 is](/blog/que-es-el-f29).",
        },
      ],
    },
  },
};
