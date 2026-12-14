import type { Post } from "../types";

/**
 * F29 explainer. Facts checked against sii.cl on 2026-12-11 (see `sources`). Pending FyR review:
 * keep `review` as pending until a FyR accountant signs it off.
 */

const SII_PLAZOS = "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1060.htm";
const SII_QUIENES = "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1051.htm";
const SII_SIN_MOVIMIENTO = "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1053.htm";
const SII_MULTAS = "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1061.htm";
const SII_RECARGOS = "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1228.htm";
const SII_RECTIFICAR = "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1906.htm";
const SII_PROPUESTA = "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_7013.htm";
const SII_HONORARIOS = "https://www.sii.cl/ayudas/nuevos_contribuyentes/boleta-honorarios.html";
const SII_CALENDARIO = "https://misiir.sii.cl/cgi_calendario/calendario.cgi?OPT=3&VIEW=2&YEAR=2026&MONTH=12&DAY=1&TYPE=F29";
const SII_CONDONACION = "https://www.sii.cl/noticias/2026/220626noti01smn.htm";

export const queEsElF29: Post = {
  slug: "que-es-el-f29",
  category: "impuestos",
  published: "2026-12-11",
  updated: "2026-12-11",
  readingMinutes: 6,
  review: { status: "pending" },
  sources: [
    { title: "¿Cuáles son los plazos para presentar el Formulario 29 de Declaración Mensual y Pago Simultáneo?", url: SII_PLAZOS, publisher: "SII" },
    { title: "¿Quiénes deben presentar el Formulario 29 de Declaración Mensual y Pago Simultáneo?", url: SII_QUIENES, publisher: "SII" },
    { title: "¿Hay que declarar, obligatoriamente, el Formulario 29 de Declaración Mensual y Pago Simultáneo aunque no se tenga movimiento?", url: SII_SIN_MOVIMIENTO, publisher: "SII" },
    { title: "Calendario Tributario: Formulario 29, diciembre de 2026", url: SII_CALENDARIO, publisher: "SII" },
    { title: "Declaración y pago del F29 hasta el día 20 de cada mes", url: "https://www.sii.cl/portales/mipyme/f29/", publisher: "SII" },
    { title: "¿Qué multas son aplicadas a los impuestos declarados en el Formulario 29 de Declaración Mensual y Pago Simultáneo si se presenta fuera del plazo legal?", url: SII_MULTAS, publisher: "SII" },
    { title: "¿Qué multas se aplican a un Formulario 29 de Declaración Mensual y Pago Simultáneo pagado fuera del plazo legal?", url: SII_RECARGOS, publisher: "SII" },
    { title: "Circular N° 44 de 2026: informa tabla de cálculos de reajustes y multas para el mes de diciembre 2026", url: "https://www.sii.cl/normativa_legislacion/circulares/2026/circu44.pdf", publisher: "SII" },
    { title: "Jurisprudencia judicial 2016 (TTA): artículos 97 N° 11 y 132 del Código Tributario, artículos 23 y 25 de la Ley sobre Impuesto a las Ventas y Servicios", url: "https://www.sii.cl/pagina/jurisprudencia/judicial/2016/tta/jj4356.htm", publisher: "SII" },
    { title: "Comienza a regir nueva política de condonación de intereses y multas por deudas tributarias", url: SII_CONDONACION, publisher: "SII" },
    { title: "¿Cómo se pueden corregir los errores del Formulario 29 de Declaración Mensual y Pago Simultáneo por Internet?", url: SII_RECTIFICAR, publisher: "SII" },
    { title: "¿Cómo se rectifica por Internet un Formulario 29 de Declaración Mensual y Pago Simultáneo?", url: "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_2027.htm", publisher: "SII" },
    { title: "¿Cómo puede ser aumentado, por Internet, el monto de un impuesto que debe declararse en un Formulario 29 de Declaración Mensual y Pago Simultáneo, ya presentado?", url: "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1063.htm", publisher: "SII" },
    { title: "Guía para declarar F29 por Internet", url: "https://www.sii.cl/pagina/iva/guia_f29.htm", publisher: "SII" },
    { title: "¿Cuáles son los códigos del Formulario 29 que se proponen?", url: SII_PROPUESTA, publisher: "SII" },
    { title: "SII ofrecerá ahora propuesta de Declaración Mensual de IVA a contribuyentes afectos al impuesto", url: "https://www.sii.cl/noticias/2017/120717noti01as.htm", publisher: "SII" },
    { title: "Instrucciones para llenar el Formulario 29 (F29) de declaración mensual y pago simultáneo de impuestos", url: "https://www.sii.cl/servicios_online/instrucciones_f29_20241112.pdf", publisher: "SII" },
    { title: "¿Cuál es la tasa del Impuesto al Valor Agregado (IVA)?", url: "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_0572.htm", publisher: "SII" },
    { title: "¿Qué son los PPM?", url: "https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_0626.htm", publisher: "SII" },
    { title: "¿El Pago Provisional Mensual (PPM) es igual para todos los contribuyentes de Primera Categoría de la Ley de Impuesto a la Renta?", url: "https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_0695.htm", publisher: "SII" },
    { title: "Boleta de honorarios: ayuda para nuevos contribuyentes", url: SII_HONORARIOS, publisher: "SII" },
    { title: "Boleta de Honorarios 2026: nueva retención del 15,25%", url: "https://www.sii.cl/destacados/boletas_honorarios/", publisher: "SII" },
    { title: "¿En qué línea del actual Formulario 29 de Declaración Mensual y Pago Simultáneo debe ser declarado el Impuesto Único de Segunda Categoría, determinado y retenido por la empresa a sus trabajadores?", url: "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1902.htm", publisher: "SII" },
  ],
  content: {
    es: {
      title: "Formulario 29 (F29): qué es y cómo declararlo cada mes",
      description:
        "Qué es el F29, quién debe presentarlo, qué impuestos incluye, plazos del día 12 y 20, F29 sin movimiento, multas por atraso y cómo rectificar.",
      excerpt:
        "El F29 es la declaración mensual con la que pagas IVA, PPM y retenciones al SII. Te explicamos qué incluye, quién debe presentarlo y qué plazos aplican.",
      body: [
        {
          type: "p",
          text: "Si tienes una pyme o eres independiente, el **F29** es un trámite tributario que se repite todos los meses y reúne buena parte de tus impuestos del día a día. Aquí va en simple, con las reglas vigentes al 11-12-2026.",
        },
        { type: "h2", id: "que-es-el-f29", text: "¿Qué es el F29?" },
        {
          type: "p",
          text: "El Formulario 29 es la **Declaración Mensual y Pago Simultáneo de Impuestos** ante el Servicio de Impuestos Internos (SII): en un mismo trámite informas cuánto debes y lo pagas.",
        },
        {
          type: "p",
          text: "Cada F29 corresponde a un **período tributario**, el mes en que ocurrieron tus ventas, compras y pagos. El F29 del período noviembre, por ejemplo, se presenta en diciembre.",
        },
        { type: "h2", id: "quien-debe-presentar-el-f29", text: "¿Quién debe presentar el F29?" },
        { type: "p", text: `Según el [SII](${SII_QUIENES}), deben presentarlo:` },
        {
          type: "ul",
          items: [
            "**Los contribuyentes de IVA** (Impuesto al Valor Agregado) que ya comenzaron su actividad, por ejemplo con su [inicio de actividades](/blog/inicio-de-actividades-sii) en primera categoría, aunque algún mes no tengan operaciones.",
            "**Quienes declaran retenciones o pagos provisionales mensuales (PPM)**, como la empresa que retiene impuesto de las boletas de honorarios que recibe o del sueldo de sus trabajadores.",
          ],
        },
        {
          type: "p",
          text: `Si eres independiente y quien recibe tu boleta de honorarios no te hace la retención (por ejemplo, una persona que no es empresa), según el [SII](${SII_HONORARIOS}) ese monto lo declaras y pagas tú en el F29.`,
        },
        { type: "h2", id: "que-impuestos-se-declaran-en-el-f29", text: "¿Qué impuestos se declaran en el F29?" },
        { type: "p", text: "Una pyme típica usa pocas líneas del formulario. Las principales son:" },
        {
          type: "ul",
          items: [
            "**IVA débito fiscal**: el IVA que cobraste en tus ventas. La tasa general del IVA es 19%.",
            "**IVA crédito fiscal**: el IVA que pagaste en las compras de tu negocio. Se resta del débito: si queda saldo a pagar, es el «IVA determinado» (código 89); si el crédito es mayor, la diferencia pasa al mes siguiente como **remanente** (código 77). Lo explicamos en [IVA débito y crédito fiscal](/blog/iva-debito-y-credito-fiscal).",
            "**PPM**: anticipos mensuales a cuenta de tu impuesto a la renta anual. Son un porcentaje de tus ingresos brutos del mes, y ese porcentaje depende de tu régimen tributario.",
            "**Retenciones de boletas de honorarios**: si tu empresa paga una boleta de honorarios, normalmente debe retener un porcentaje del monto bruto (15,25% en 2026) y pagarlo en el F29. Detalles en [retención de boletas de honorarios 2026](/blog/retencion-boletas-de-honorarios-2026).",
            "**Impuesto único de segunda categoría**: el impuesto sobre el sueldo de tus trabajadores. Si tienes empleados, tu empresa lo calcula, lo retiene de su remuneración y lo paga en el F29.",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Revisa la propuesta del SII antes de enviarla",
          text: `En sii.cl verás una **propuesta de F29** armada con tus facturas y notas de crédito y débito electrónicas. Según el [SII](${SII_PROPUESTA}), también trae las retenciones de boletas de honorarios, el PPM obligatorio (mediante un asistente) y el remanente del mes anterior, pero las ventas con boleta, voucher u otros vales las ingresas tú en el asistente. Revisa cada cifra antes de enviarla.`,
        },
        {
          type: "example",
          title: "Ejemplo ficticio: el F29 de una pyme en un mes",
          rows: [
            { label: "Ventas netas del mes", value: "$10.000.000" },
            { label: "IVA débito fiscal (19%)", value: "$1.900.000" },
            { label: "Compras netas del mes", value: "$6.000.000" },
            { label: "IVA crédito fiscal (19%)", value: "$1.140.000" },
            { label: "IVA a pagar (débito − crédito)", value: "$760.000" },
            { label: "PPM (tasa ficticia de 1%)", value: "$100.000" },
            { label: "Retención de una boleta de honorarios de $1.000.000 bruto (15,25%, tasa 2026)", value: "$152.500" },
            { label: "Total a pagar en el F29", value: "$1.012.500" },
          ],
          note: "Montos ficticios. IVA: $10.000.000 × 19% = $1.900.000 y $6.000.000 × 19% = $1.140.000; $1.900.000 − $1.140.000 = $760.000. PPM: suponemos ingresos brutos iguales a las ventas netas y una tasa de 1% solo para el ejemplo (la tuya depende de tu régimen): $10.000.000 × 1% = $100.000. Retención: $1.000.000 × 15,25% = $152.500. Total: $760.000 + $100.000 + $152.500 = $1.012.500.",
        },
        { type: "h2", id: "plazo-para-declarar-el-f29", text: "¿Hasta qué día se puede declarar el F29?" },
        { type: "p", text: `Todas estas fechas son del mes siguiente al período que declaras ([SII](${SII_PLAZOS})):` },
        {
          type: "ul",
          items: [
            "**Día 12**: plazo general para declarar y pagar.",
            "**Día 20**: si declaras **y pagas por internet** en sii.cl y, además, eres facturador electrónico (primera categoría) o emisor de boletas de honorarios electrónicas (segunda categoría). Este último requisito no se exige a quien, por su actividad, no está obligado a emitir documentos tributarios.",
            "**Día 28**: declaraciones por internet sin pago, incluido el F29 sin movimiento.",
          ],
        },
        {
          type: "p",
          text: `Si el día 12 o el día 20 cae sábado, domingo o feriado, el vencimiento pasa al **día hábil siguiente**. Por eso, en diciembre de 2026 (F29 del período noviembre), si pagas en línea (PEL), el plazo general vence el lunes 14-12-2026 y el ampliado el lunes 21-12-2026, según el [calendario tributario del SII](${SII_CALENDARIO}).`,
        },
        {
          type: "callout",
          tone: "warn",
          title: "Si pagas con PEC, revisa la fecha",
          text: "Si pagas con **PEC** (pago con mandato: autorizas a tu banco a cargar el monto en tu cuenta corriente), el calendario del SII muestra un vencimiento anterior. Confírmalo cada mes.",
        },
        { type: "h2", id: "f29-sin-movimiento", text: "¿Qué es un F29 sin movimiento y cuándo se presenta?" },
        {
          type: "p",
          text: `Es el F29 de un mes sin operaciones: todos los códigos de impuestos quedan en cero o vacíos, salvo los datos de identificación y el remanente que arrastres. Si eres contribuyente de IVA, el [SII](${SII_SIN_MOVIMIENTO}) indica que debes presentarlo **igual, todos los meses**, aunque no hayas vendido ni comprado nada.`,
        },
        {
          type: "p",
          text: "Solo se presenta por internet, hasta el día 28 del mes siguiente. Si después descubres que sí hubo operaciones, tendrás que corregir la declaración y pagar el impuesto con los recargos que correspondan.",
        },
        { type: "h2", id: "que-pasa-si-declaro-el-f29-atrasado", text: "¿Qué pasa si declaro o pago el F29 atrasado?" },
        { type: "p", text: `Según el [SII](${SII_RECARGOS}), a un F29 declarado y pagado fuera de plazo se le suman:` },
        {
          type: "ul",
          items: [
            "**Reajuste**, según la variación del IPC (índice de precios al consumidor).",
            "**Intereses**, con una tasa diaria que el SII fija cada semestre (artículo 53 del Código Tributario).",
            "**Multa**, calculada sobre el monto ya reajustado.",
          ],
        },
        {
          type: "p",
          text: `Para los impuestos de retención o recargo, como el IVA o las retenciones de honorarios, el [artículo 97 N° 11 del Código Tributario](${SII_MULTAS}) fija una multa de 10% de lo adeudado, que sube 2% por cada mes o fracción de mes de atraso, con tope de 30%. Si el SII detecta la omisión en una fiscalización, la multa parte en 20% y su tope sube a 60%.`,
        },
        {
          type: "callout",
          tone: "warn",
          title: "Pagar pronto cuesta menos",
          text: `El SII y la Tesorería pueden condonar (perdonar) parte de los intereses y multas si no estás en una situación que te excluya, y la rebaja es mayor mientras más nueva sea la deuda. La [política vigente](${SII_CONDONACION}) rige desde el 18-06-2026.`,
        },
        { type: "h2", id: "como-rectificar-el-f29", text: "¿Cómo corrijo un F29 con errores?" },
        {
          type: "p",
          text: "Si te equivocaste, presentas una **rectificatoria**: una nueva declaración que corrige la original. Se hace en sii.cl, en el menú Impuestos mensuales, opción «Corregir o rectificar declaración», donde ves tus F29 de los últimos 7 años.",
        },
        {
          type: "p",
          text: `Si la corrección aumenta el impuesto, pagas la diferencia con sus recargos legales. Si no puedes hacerlo en línea, el [SII](${SII_RECTIFICAR}) indica que puedes presentar una petición administrativa o ir a la oficina del SII de tu domicilio comercial.`,
        },
        { type: "h2", id: "como-te-ayudan-tesorero-ai-y-fyr", text: "¿Cómo te ayudan Tesorero.ai y FyR con el F29?" },
        {
          type: "p",
          text: "Tesorero.ai prepara cada mes un **borrador de tu F29** y te lo explica línea por línea: de dónde sale cada número y por qué. Un contador de **FyR Consultores y Auditores** revisa y aprueba cada cifra.",
        },
        {
          type: "p",
          text: "La plataforma no presenta nada al SII: la declaración y el pago se hacen fuera de Tesorero.ai, a cargo de FyR y con tu autorización. ¿Quieres saber cuánto costaría para tu empresa? Usa el [cotizador de FyR](/cotizador) o revisa los [planes de Tesorero.ai](/planes).",
        },
      ],
      faq: [
        {
          q: "¿Qué es el F29 en palabras simples?",
          a: "Es el formulario mensual con el que declaras y pagas al SII, en un solo trámite, el IVA, los PPM y las retenciones de tu negocio.",
        },
        {
          q: "¿Hasta qué fecha se paga el F29?",
          a: "Por regla general, hasta el día 12 del mes siguiente. Si declaras y pagas por internet y eres facturador electrónico o emisor de boletas de honorarios electrónicas, hasta el día 20. Si ese día cae sábado, domingo o feriado, pasa al día hábil siguiente. Las declaraciones por internet sin pago vencen el día 28.",
        },
        {
          q: "¿Tengo que presentar el F29 si no tuve ventas?",
          a: "Si eres contribuyente de IVA, sí: debes presentar un F29 sin movimiento por internet, hasta el día 28 del mes siguiente.",
        },
        {
          q: "¿Cuánto es la multa por presentar el F29 atrasado?",
          a: "Depende del caso. Si pagas tarde impuestos de retención o recargo, como el IVA, la multa parte en 10% de lo adeudado y sube 2% por cada mes o fracción de mes de atraso, hasta 30%. Si el SII detecta la omisión en una fiscalización, parte en 20% con tope de 60%. Además se suman reajuste e intereses.",
        },
        {
          q: "¿Se puede corregir un F29 ya presentado?",
          a: "Sí, con una declaración rectificatoria en sii.cl. Si la corrección aumenta el impuesto, pagas la diferencia con los recargos legales.",
        },
      ],
    },
    en: {
      title: "Form 29 (F29) in Chile: what it is and how to file it",
      description:
        "What Chile's F29 is, who files it, which taxes it covers, the 12th and 20th deadlines, nil returns, late-filing penalties and how to amend it.",
      excerpt:
        "The F29 is the monthly return you use to pay IVA (VAT), PPM and withholdings to the SII. Here is what it includes, who files it and which deadlines apply.",
      body: [
        {
          type: "p",
          text: "If you run a small business (pyme) or work as a freelancer in Chile, the **F29** is a tax filing you repeat every month, and it brings together a good share of your day-to-day taxes. Here it is in plain words, with the rules in force on 11 December 2026.",
        },
        { type: "h2", id: "que-es-el-f29", text: "What is the F29?" },
        {
          type: "p",
          text: "Form 29 is the **Declaración Mensual y Pago Simultáneo de Impuestos** (monthly return and simultaneous tax payment) filed with the Servicio de Impuestos Internos (SII, Chile's tax authority): in a single step you report what you owe and pay it.",
        },
        {
          type: "p",
          text: "Each F29 covers one **tax period**, the month in which your sales, purchases and payments took place. For example, the F29 for the November period is filed in December.",
        },
        { type: "h2", id: "quien-debe-presentar-el-f29", text: "Who has to file the F29?" },
        { type: "p", text: `According to the [SII](${SII_QUIENES}), it must be filed by:` },
        {
          type: "ul",
          items: [
            "**IVA taxpayers** (IVA is Chile's VAT) who have actually started their business, for example by registering their [inicio de actividades](/blog/inicio-de-actividades-sii) (business start-up registration) under the first category, even in months with no transactions.",
            "**Anyone who reports tax withholdings or PPM** (pagos provisionales mensuales, monthly prepayments), such as a company that withholds tax from the boletas de honorarios (fee receipts) it receives or from its employees' salaries.",
          ],
        },
        {
          type: "p",
          text: `If you are a freelancer and the person receiving your boleta de honorarios does not withhold the tax (for example, an individual who is not a business), the [SII](${SII_HONORARIOS}) says you report and pay that amount yourself in the F29.`,
        },
        { type: "h2", id: "que-impuestos-se-declaran-en-el-f29", text: "Which taxes go into the F29?" },
        { type: "p", text: "A typical small business uses only a few lines of the form. The main ones are:" },
        {
          type: "ul",
          items: [
            "**IVA débito fiscal** (output VAT): the IVA you charged on your sales. The general IVA rate is 19%.",
            "**IVA crédito fiscal** (input VAT): the IVA you paid on your business purchases. It is subtracted from output VAT: if there is a balance to pay, that is the “IVA determinado” (code 89); if input is higher, the difference carries over to the next month as a **remanente** (credit carry-forward, code 77). We explain it in [IVA débito y crédito fiscal](/blog/iva-debito-y-credito-fiscal).",
            "**PPM**: monthly advance payments towards your annual income tax. They are a percentage of your gross income for the month, and that percentage depends on your tax regime.",
            "**Withholding on boletas de honorarios**: if your company pays a fee receipt, it normally has to withhold a percentage of the gross amount (15.25% in 2026) and pay it in the F29. Details in [retención de boletas de honorarios 2026](/blog/retencion-boletas-de-honorarios-2026).",
            "**Impuesto único de segunda categoría** (employment income tax): the tax on your employees' salaries. If you have employees, your company calculates it, withholds it from their pay and pays it in the F29.",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Review the SII's proposal before you submit it",
          text: `On sii.cl you will see an **F29 proposal** built from your electronic invoices and credit and debit notes. According to the [SII](${SII_PROPUESTA}), it also includes withholdings on boletas de honorarios, your mandatory PPM (through an assistant) and the remanente carried over from the previous month, but you enter sales made with boletas (sales receipts), card vouchers or other slips yourself in the assistant. Check every figure before you submit it.`,
        },
        {
          type: "example",
          title: "Fictitious example: one month's F29 for a small business",
          rows: [
            { label: "Net sales for the month", value: "CLP 10,000,000" },
            { label: "Output VAT, IVA débito (19%)", value: "CLP 1,900,000" },
            { label: "Net purchases for the month", value: "CLP 6,000,000" },
            { label: "Input VAT, IVA crédito (19%)", value: "CLP 1,140,000" },
            { label: "IVA payable (output − input)", value: "CLP 760,000" },
            { label: "PPM (fictitious 1% rate)", value: "CLP 100,000" },
            { label: "Withholding on a CLP 1,000,000 gross fee receipt (15.25%, 2026 rate)", value: "CLP 152,500" },
            { label: "Total payable in the F29", value: "CLP 1,012,500" },
          ],
          note: "Fictitious amounts. IVA: CLP 10,000,000 × 19% = CLP 1,900,000 and CLP 6,000,000 × 19% = CLP 1,140,000; CLP 1,900,000 − CLP 1,140,000 = CLP 760,000. PPM: we assume gross income equals net sales and use a 1% rate for this example only (yours depends on your regime): CLP 10,000,000 × 1% = CLP 100,000. Withholding: CLP 1,000,000 × 15.25% = CLP 152,500. Total: CLP 760,000 + CLP 100,000 + CLP 152,500 = CLP 1,012,500.",
        },
        { type: "h2", id: "plazo-para-declarar-el-f29", text: "What is the F29 deadline?" },
        { type: "p", text: `All these dates fall in the month after the period you are reporting ([SII](${SII_PLAZOS})):` },
        {
          type: "ul",
          items: [
            "**The 12th**: general deadline to file and pay.",
            "**The 20th**: if you file **and pay online** at sii.cl and you are also an electronic invoicer (first category) or issue electronic boletas de honorarios (second category). The second requirement does not apply to taxpayers whose activity does not oblige them to issue tax documents.",
            "**The 28th**: online returns with nothing to pay, including a nil F29 (sin movimiento).",
          ],
        },
        {
          type: "p",
          text: `If the 12th or the 20th falls on a Saturday, Sunday or public holiday, the deadline moves to the **next business day**. That is why, in December 2026 (F29 for the November period), if you pay online (PEL, pago en línea), the general deadline is Monday 14 December 2026 and the extended one is Monday 21 December 2026, according to the [SII tax calendar](${SII_CALENDARIO}).`,
        },
        {
          type: "callout",
          tone: "warn",
          title: "Paying by PEC? Check the date",
          text: "If you pay by **PEC** (payment by mandate: you authorise your bank to debit the amount from your current account), the SII calendar shows an earlier deadline. Check it every month.",
        },
        { type: "h2", id: "f29-sin-movimiento", text: "What is a nil F29 (sin movimiento) and when is it filed?" },
        {
          type: "p",
          text: `It is the F29 for a month with no transactions: all the tax codes are left at zero or empty, except your identification details and any remanente you carry over. If you are an IVA taxpayer, the [SII](${SII_SIN_MOVIMIENTO}) says you must still file it **every month**, even if you neither sold nor bought anything.`,
        },
        {
          type: "p",
          text: "It can only be filed online, by the 28th of the following month. If you later find that there were transactions after all, you will have to correct the return and pay the tax with the applicable surcharges.",
        },
        { type: "h2", id: "que-pasa-si-declaro-el-f29-atrasado", text: "What happens if I file or pay the F29 late?" },
        { type: "p", text: `According to the [SII](${SII_RECARGOS}), an F29 filed and paid late carries:` },
        {
          type: "ul",
          items: [
            "**Reajuste** (inflation adjustment), based on the change in the IPC (consumer price index).",
            "**Interest**, at a daily rate the SII sets every six months (article 53 of the Código Tributario, Chile's Tax Code).",
            "**A fine**, calculated on the inflation-adjusted amount.",
          ],
        },
        {
          type: "p",
          text: `For taxes that are withheld or charged on top of the price, such as IVA or withholding on fee receipts, [article 97 No. 11 of the Tax Code](${SII_MULTAS}) sets a fine of 10% of the amount owed, rising by 2% for each month or part of a month of delay, capped at 30%. If the SII detects the omission during an audit, the fine starts at 20% and the cap rises to 60%.`,
        },
        {
          type: "callout",
          tone: "warn",
          title: "Paying sooner costs less",
          text: `The SII and the Tesorería (Treasury) can waive part of the interest and fines if you are not in a situation that excludes you, and the reduction is larger the newer the debt. The [current policy](${SII_CONDONACION}) has applied since 18 June 2026.`,
        },
        { type: "h2", id: "como-rectificar-el-f29", text: "How do I correct an F29 with mistakes?" },
        {
          type: "p",
          text: "If you made a mistake, you file a **rectificatoria** (amended return): a new return that corrects the original. You do it at sii.cl, in the Impuestos mensuales (monthly taxes) menu, option “Corregir o rectificar declaración”, where you can see your F29s from the last 7 years.",
        },
        {
          type: "p",
          text: `If the correction increases the tax, you pay the difference plus the legal surcharges. If you cannot do it online, the [SII](${SII_RECTIFICAR}) says you can file an administrative request (petición administrativa) or go to the SII office for your business address.`,
        },
        { type: "h2", id: "como-te-ayudan-tesorero-ai-y-fyr", text: "How do Tesorero.ai and FyR help with the F29?" },
        {
          type: "p",
          text: "Every month Tesorero.ai prepares a **draft of your F29** and explains it line by line: where each number comes from and why. An accountant from **FyR Consultores y Auditores** reviews and approves every figure.",
        },
        {
          type: "p",
          text: "The platform does not file anything with the SII: the return and payment are made outside Tesorero.ai, handled by FyR with your authorisation. Want to know what it would cost for your business? Use the [FyR quote tool](/cotizador) or see the [Tesorero.ai plans](/planes).",
        },
      ],
      faq: [
        {
          q: "What is the F29, in simple terms?",
          a: "It is the monthly form you use to report and pay your business's IVA (VAT), PPM (monthly prepayments) and withholdings to the SII, in a single step.",
        },
        {
          q: "When is the F29 due?",
          a: "As a general rule, by the 12th of the following month. If you file and pay online and you are an electronic invoicer or issue electronic boletas de honorarios (fee receipts), by the 20th. If that day falls on a Saturday, Sunday or public holiday, it moves to the next business day. Online returns with nothing to pay are due on the 28th.",
        },
        {
          q: "Do I have to file the F29 if I had no sales?",
          a: "If you are an IVA taxpayer, yes: you must file a nil F29 (sin movimiento) online by the 28th of the following month.",
        },
        {
          q: "How much is the fine for filing the F29 late?",
          a: "It depends on the case. If you are late paying taxes that are withheld or charged on top of the price, such as IVA, the fine starts at 10% of the amount owed and rises by 2% for each month or part of a month of delay, up to 30%. If the SII detects the omission during an audit, it starts at 20% with a 60% cap. Inflation adjustment and interest are added on top.",
        },
        {
          q: "Can I correct an F29 I have already filed?",
          a: "Yes, with an amended return (rectificatoria) at sii.cl. If the correction increases the tax, you pay the difference plus the legal surcharges.",
        },
      ],
    },
  },
};
