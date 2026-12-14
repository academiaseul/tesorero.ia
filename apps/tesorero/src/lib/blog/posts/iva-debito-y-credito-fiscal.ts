import type { Post } from "../types";

/**
 * IVA débito y crédito fiscal. Facts checked on 11-12-2026 against DL 825 (BCN, latest version, in
 * force since 05-03-2026: arts. 14, 20, 21, 23, 24, 25, 26, 27, 27 bis, 36, 64, 70) and the SII
 * pages listed in `sources`.
 * Amounts in the examples are fictitious and computed at the 19% rate of art. 14.
 * Pending FyR review: do not mark as reviewed until a FyR accountant has really reviewed it.
 */
export const ivaDebitoYCreditoFiscal: Post = {
  slug: "iva-debito-y-credito-fiscal",
  category: "iva",
  published: "2026-12-11",
  updated: "2026-12-11",
  readingMinutes: 7,
  review: { status: "pending" },
  sources: [
    {
      title: "Decreto Ley 825, Ley sobre Impuesto a las Ventas y Servicios",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=6369",
      publisher: "BCN",
    },
    {
      title: "¿Cuáles son los impuestos indirectos en Chile?",
      url: "https://www.sii.cl/siieduca/aprende-con-nosotros/cuales-son-los-impuestos-indirectos.html",
      publisher: "SII",
    },
    {
      title: "Glosario Financiero",
      url: "https://www.sii.cl/siieduca/aprende-con-nosotros/glosario-financiero.html",
      publisher: "SII",
    },
    {
      title:
        "¿Cómo se actualiza el remanente del Crédito Fiscal del mes anterior si el actual Formulario 29 de Declaración Mensual y Pago Simultáneo no considera valores en Unidades Tributarias Mensuales (UTM)?",
      url: "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1926.htm",
      publisher: "SII",
    },
    {
      title: "¿Cuándo corresponde el uso del crédito fiscal?",
      url: "https://www.sii.cl/destacados/f29/usocreditofiscal.htm",
      publisher: "SII",
    },
    {
      title:
        "¿Al emitir boletas de honorarios, se puede recuperar el Impuesto al Valor Agregado (IVA) de facturas que incluyen compras destinadas al desarrollo de la actividad?",
      url: "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_0841.htm",
      publisher: "SII",
    },
    {
      title: "SII refuerza control al uso indebido de facturas por compras personales en supermercados y restaurantes",
      url: "https://www.sii.cl/noticias/2024/191224noti01smn.htm",
      publisher: "SII",
    },
    {
      title: "¿Cuáles son los plazos para presentar el Formulario 29 de Declaración Mensual y Pago Simultáneo?",
      url: "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1060.htm",
      publisher: "SII",
    },
    {
      title: "Instrucciones para llenar el Formulario 29 (F29) de declaración mensual y pago simultáneo de impuestos",
      url: "https://www.sii.cl/servicios_online/instrucciones_f29_20241112.pdf",
      publisher: "SII",
    },
  ],
  content: {
    es: {
      title: "IVA débito y crédito fiscal: qué son y cómo se calculan",
      description:
        "Qué es el IVA débito y crédito fiscal, cómo se calcula el IVA a pagar cada mes en Chile, qué es el remanente y qué compras dan derecho a crédito.",
      excerpt:
        "El débito fiscal es el IVA que cobras en tus ventas; el crédito fiscal, el que pagas en compras del negocio con factura. Te explicamos cómo se restan, qué es el remanente y los errores más comunes.",
      body: [
        {
          type: "p",
          text: "Si vendes con factura o boleta, tu declaración mensual de impuestos muestra dos conceptos: **débito fiscal** y **crédito fiscal**. De ellos depende cuánto IVA pagas. Aquí te los explicamos simple y con ejemplos.",
        },
        {
          type: "callout",
          tone: "info",
          title: "En corto",
          text: "**IVA a pagar = débito fiscal − crédito fiscal.** Si el crédito es mayor, ese mes no pagas IVA y la diferencia pasa al mes siguiente como remanente.",
        },
        { type: "h2", id: "que-es-el-iva-y-su-tasa", text: "¿Qué es el IVA y cuál es su tasa en Chile?" },
        {
          type: "p",
          text: "El **IVA (Impuesto al Valor Agregado)** grava las ventas y los servicios. Se cobra en cada etapa de la cadena comercial y, al final, lo soporta el consumidor final. Lo regula el [Decreto Ley 825](https://www.bcn.cl/leychile/navegar?idNorma=6369), la Ley sobre Impuesto a las Ventas y Servicios.",
        },
        {
          type: "p",
          text: "A diciembre de 2026, la tasa es **19%** sobre la base imponible, que en una venta simple es el precio neto (sin IVA). Una venta neta de $100.000 lleva $19.000 de IVA, y el total es $119.000. Tu negocio cobra IVA en sus ventas, descuenta el que pagó en sus compras y entrega la diferencia al Fisco cada mes.",
        },
        { type: "h2", id: "que-es-el-debito-fiscal", text: "¿Qué es el IVA débito fiscal?" },
        {
          type: "p",
          text: "El **débito fiscal** es el IVA que cobraste en tus ventas y servicios del mes. Incluye el IVA de tus facturas y también el de tus boletas, aunque estas muestren el precio con IVA incluido. Para separarlo, divide el total por 1,19: una boleta de $119.000 tiene $100.000 netos y $19.000 de IVA.",
        },
        { type: "h2", id: "que-es-el-credito-fiscal", text: "¿Qué es el IVA crédito fiscal?" },
        {
          type: "p",
          text: "El **crédito fiscal** es el IVA que pagaste en tus compras del mes y que la ley te permite descontar de tu débito. Para usarlo, en lo básico:",
        },
        {
          type: "ul",
          items: [
            "El IVA debe venir **desglosado en una factura** (separado del precio neto) o, en importaciones, en el comprobante de pago del IVA.",
            "La compra debe tener relación con tu **giro**, la actividad de tu negocio: mercadería, insumos, equipos o gastos generales del negocio.",
            "La factura debe estar anotada en tus registros de compras.",
          ],
        },
        {
          type: "p",
          text: "En la factura electrónica, por regla general, el crédito se usa en el mes en que das el **acuse de recibo** (la confirmación de que recibiste lo que compraste) o en que la ley da por recibida la mercadería. Si en cambio [reclamas la factura](https://www.sii.cl/destacados/f29/usocreditofiscal.htm) en el registro del SII (por ejemplo, porque no llegó la mercadería), esa factura no te da crédito.",
        },
        { type: "h2", id: "como-se-calcula-el-iva-a-pagar", text: "¿Cómo se calcula el IVA a pagar cada mes?" },
        {
          type: "p",
          text: "Se resta **débito fiscal − crédito fiscal** del mismo mes. Si el resultado es positivo, ese es el IVA que pagas, y se declara en el [Formulario 29 (F29)](/blog/que-es-el-f29) ante el SII (Servicio de Impuestos Internos). Por regla general, el plazo vence el día 12 del mes siguiente, o el día 20 si eres facturador electrónico y declaras y pagas por internet.",
        },
        {
          type: "example",
          title: "Ejemplo 1: un mes con IVA a pagar (montos ficticios)",
          rows: [
            { label: "Ventas netas del mes", value: "$2.000.000" },
            { label: "IVA débito fiscal (19%)", value: "$380.000" },
            { label: "Compras netas del negocio, con factura", value: "$1.200.000" },
            { label: "IVA crédito fiscal (19%)", value: "$228.000" },
            { label: "IVA a pagar en el F29", value: "$152.000" },
          ],
          note: "Débito: $2.000.000 × 19% = $380.000. Crédito: $1.200.000 × 19% = $228.000. IVA a pagar: $380.000 − $228.000 = $152.000.",
        },
        { type: "h2", id: "remanente-de-credito-fiscal", text: "¿Qué pasa si el crédito fiscal es mayor que el débito?" },
        {
          type: "p",
          text: "Pasa, por ejemplo, en un mes en que compraste equipos. No pagas IVA y la diferencia queda como **remanente de crédito fiscal**: un saldo a tu favor que se suma al crédito del mes siguiente, y así hasta agotarse. La devolución en dinero solo procede en casos especiales que define la ley, como ciertas compras de activo fijo o las exportaciones.",
        },
        {
          type: "p",
          text: "La ley permite **reajustar** el remanente con la **UTM (unidad tributaria mensual)**, un valor en pesos que se actualiza cada mes según el IPC (índice de precios al consumidor): el saldo se divide por la UTM del mes en que presentas la declaración donde se generó, y luego se multiplica por la UTM del mes en que presentas la declaración donde lo usas. El SII lo detalla en [esta pregunta frecuente](https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1926.htm).",
        },
        {
          type: "example",
          title: "Ejemplo 2: remanente que pasa al mes siguiente (montos ficticios)",
          rows: [
            { label: "Mes 1 · débito (ventas netas $1.000.000)", value: "$190.000" },
            { label: "Mes 1 · crédito (compras netas $1.500.000)", value: "$285.000" },
            { label: "Mes 1 · IVA a pagar", value: "$0" },
            { label: "Mes 1 · remanente para el mes siguiente", value: "$95.000" },
            { label: "Mes 2 · débito (ventas netas $2.000.000)", value: "$380.000" },
            { label: "Mes 2 · crédito (compras netas $1.000.000)", value: "$190.000" },
            { label: "Mes 2 · IVA a pagar, usando el remanente", value: "$95.000" },
          ],
          note: "Cada débito y crédito es el 19% de su monto neto. Mes 1: $285.000 − $190.000 = $95.000 de remanente. Mes 2: $380.000 − $190.000 − $95.000 = $95.000. Para simplificar, se supone que la UTM no cambió entre ambos meses; en la práctica, el reajuste puede cambiar el monto en pesos del remanente.",
        },
        {
          type: "h2",
          id: "que-documentos-dan-derecho-a-credito",
          text: "¿Qué documentos dan derecho a crédito fiscal y cuáles no?",
        },
        {
          type: "p",
          text: "**Sí dan derecho**, si la compra es del negocio: las facturas de tus proveedores con IVA desglosado, las notas de débito que recibes y el IVA pagado en importaciones. **Por regla general, no dan derecho:**",
        },
        {
          type: "ul",
          items: [
            "**Las boletas**: el crédito exige una factura con el IVA separado.",
            "**Las compras personales o ajenas al giro**, aunque tengan factura. Con una resolución de diciembre de 2024, el SII reforzó el control en supermercados y restaurantes: para compras personales corresponde boleta.",
            "**Las compras para ventas exentas o no afectas a IVA.** Si vendes en parte con IVA y en parte exento, el crédito de las compras comunes se calcula en forma proporcional.",
            "**Automóviles, station wagons y similares**, y su combustible, repuestos y reparaciones, salvo excepciones (por ejemplo, si tu giro es venderlos o arrendarlos).",
            "**Las facturas falsas, no fidedignas o sin los requisitos legales**, o emitidas por quien no es contribuyente de IVA.",
          ],
        },
        {
          type: "p",
          text: "Si emites **boletas de honorarios**, el SII indica que no recuperas el IVA de tus compras, porque ese derecho es de los contribuyentes de primera categoría (los que tributan como empresa o negocio, no por honorarios) con ventas o servicios afectos a IVA. Ver [retención de boletas de honorarios](/blog/retencion-boletas-de-honorarios-2026).",
        },
        { type: "h2", id: "notas-de-credito-y-debito", text: "¿Cómo afectan las notas de crédito y de débito al IVA?" },
        {
          type: "p",
          text: "La **nota de crédito** rebaja una factura ya emitida (descuentos posteriores, devoluciones, servicios anulados) y la **nota de débito** la aumenta. Quien emite una nota de crédito baja su débito; quien la recibe baja su crédito. La nota de débito funciona al revés: sube el débito del emisor y el crédito del receptor.",
        },
        {
          type: "p",
          text: "Ejemplo: vendiste $500.000 netos más $95.000 de IVA y te devuelven la mitad. La nota de crédito lleva $47.500 de IVA ($250.000 × 19%): tu débito baja en $47.500 y el crédito de tu cliente, en lo mismo. Ojo con los plazos: para rebajar el IVA de mercadería devuelta, la ley exige que la devolución ocurra dentro de seis meses desde la entrega.",
        },
        { type: "h2", id: "errores-comunes", text: "¿Cuáles son los errores más comunes con el crédito fiscal?" },
        {
          type: "ul",
          items: [
            "**Usar el IVA de compras personales o ajenas al negocio.** No es crédito fiscal y el SII puede objetarlo.",
            "**Pedir boleta en compras del giro.** Sin factura, pierdes ese crédito.",
            "**Perder facturas o registrarlas tarde.** La ley permite usar ese crédito en los dos meses siguientes solo si recibiste o registraste la factura con atraso por un hecho que no depende de ti.",
            "**Olvidar las notas de crédito recibidas**, que rebajan tu crédito.",
            "**No arrastrar el remanente** al F29 siguiente: pagarías más IVA del que corresponde.",
          ],
        },
        { type: "h2", id: "como-te-ayuda-tesorero", text: "¿Cómo te ayuda Tesorero.ai con el IVA?" },
        {
          type: "p",
          text: "Tesorero.ai prepara cada mes un **borrador** de tu F29 con el débito, el crédito y el remanente calculados a partir de tus documentos. Un contador de **FyR Consultores y Auditores** revisa y valida cada cifra, y FyR presenta la declaración ante el SII, con tu autorización, fuera de la plataforma. [Cotiza con FyR](/cotizador) o [revisa los planes](/planes).",
        },
      ],
      faq: [
        {
          q: "¿Cuál es la tasa del IVA en Chile en 2026?",
          a: "La tasa es 19% sobre la base imponible, según el artículo 14 de la Ley sobre Impuesto a las Ventas y Servicios (DL 825). Con esa tasa se calculan tanto el débito como el crédito fiscal.",
        },
        {
          q: "¿Cómo se calcula el IVA a pagar?",
          a: "Al débito fiscal (el IVA de tus ventas) le restas el crédito fiscal (el IVA de las compras del negocio con factura) y el remanente del mes anterior, si tienes. Si el resultado es positivo, ese es el IVA a pagar en el [F29](/blog/que-es-el-f29).",
        },
        {
          q: "¿Una boleta da derecho a crédito fiscal?",
          a: "Por regla general, no. El crédito fiscal exige una factura con el IVA desglosado y una compra relacionada con tu giro. Si compras para el negocio, pide factura.",
        },
        {
          q: "¿Qué es el remanente de crédito fiscal?",
          a: "Es el saldo a tu favor que queda cuando el crédito fiscal del mes supera al débito. Se suma al crédito del mes siguiente, y la ley permite reajustarlo usando la UTM.",
        },
        {
          q: "¿Puedo usar el IVA de compras personales como crédito fiscal?",
          a: "No. Solo dan derecho a crédito las compras relacionadas con el giro o actividad de tu negocio. Para compras personales corresponde pedir boleta.",
        },
      ],
    },
    en: {
      title: "Chile VAT (IVA): débito and crédito fiscal explained",
      description:
        "How Chile's VAT (IVA) works: débito and crédito fiscal, how the monthly IVA payment is calculated, carry-forward credit and which purchases qualify.",
      excerpt:
        "Débito fiscal is the IVA you charge on sales; crédito fiscal is the IVA you pay on business purchases backed by an invoice. Here is how they offset, what the carry-forward is, and the most common mistakes.",
      body: [
        {
          type: "p",
          text: "If you sell with invoices or receipts in Chile, your monthly tax return shows two figures: **débito fiscal** (output VAT) and **crédito fiscal** (input VAT). They decide how much IVA (Chile's VAT) you pay. Here they are in plain language, with examples.",
        },
        {
          type: "callout",
          tone: "info",
          title: "In short",
          text: "**IVA payable = débito fiscal − crédito fiscal.** If the crédito is larger, you pay no IVA that month and the difference carries over to the next month as a remanente (carry-forward credit).",
        },
        { type: "h2", id: "que-es-el-iva-y-su-tasa", text: "What is IVA and what is its rate in Chile?" },
        {
          type: "p",
          text: "**IVA (Impuesto al Valor Agregado, Chile's value added tax)** applies to sales and services. It is charged at every stage of the supply chain and, in the end, it is borne by the final consumer. It is governed by [Decree Law 825](https://www.bcn.cl/leychile/navegar?idNorma=6369), the Ley sobre Impuesto a las Ventas y Servicios (Sales and Services Tax Law).",
        },
        {
          type: "p",
          text: "As of December 2026, the rate is **19%** of the taxable base, which in a simple sale is the net price (before IVA). A net sale of CLP 100,000 carries CLP 19,000 of IVA, for a total of CLP 119,000. Your business charges IVA on its sales, subtracts the IVA it paid on its purchases, and pays the difference to the Treasury every month.",
        },
        { type: "h2", id: "que-es-el-debito-fiscal", text: "What is IVA débito fiscal?" },
        {
          type: "p",
          text: "**Débito fiscal** is the IVA you charged on your sales and services during the month. It includes the IVA on your facturas (invoices) and also on your boletas (consumer receipts), even when a boleta shows the price with IVA included. To separate it, divide the total by 1.19: a CLP 119,000 boleta is CLP 100,000 net plus CLP 19,000 of IVA.",
        },
        { type: "h2", id: "que-es-el-credito-fiscal", text: "What is IVA crédito fiscal?" },
        {
          type: "p",
          text: "**Crédito fiscal** is the IVA you paid on your purchases during the month, which the law lets you subtract from your débito. The basic conditions to use it:",
        },
        {
          type: "ul",
          items: [
            "The IVA must be **itemized on a factura** (invoice), separate from the net price, or, for imports, appear on the receipt for the IVA paid.",
            "The purchase must relate to your **giro**, your registered business activity: goods for resale, supplies, equipment or general business expenses.",
            "The invoice must be recorded in your purchase records.",
          ],
        },
        {
          type: "p",
          text: "With electronic invoices, as a general rule, you use the crédito in the month you give the **acuse de recibo** (acknowledgment of receipt, confirming you received what you bought) or in which the law deems the goods received. If you instead [dispute the invoice](https://www.sii.cl/destacados/f29/usocreditofiscal.htm) in the SII's registry (for example, because the goods never arrived), that invoice gives you no crédito.",
        },
        { type: "h2", id: "como-se-calcula-el-iva-a-pagar", text: "How is the IVA you owe each month calculated?" },
        {
          type: "p",
          text: "You subtract **débito fiscal − crédito fiscal** for the same month. If the result is positive, that is the IVA you pay, reported on [Form 29 (F29)](/blog/que-es-el-f29) to the SII (Servicio de Impuestos Internos, Chile's tax authority). As a general rule, it is due by the 12th of the following month, or by the 20th if you issue electronic invoices and file and pay online.",
        },
        {
          type: "example",
          title: "Example 1: a month with IVA to pay (fictitious amounts)",
          rows: [
            { label: "Net sales for the month", value: "CLP 2,000,000" },
            { label: "IVA débito fiscal (19%)", value: "CLP 380,000" },
            { label: "Net business purchases, with invoice", value: "CLP 1,200,000" },
            { label: "IVA crédito fiscal (19%)", value: "CLP 228,000" },
            { label: "IVA payable on the F29", value: "CLP 152,000" },
          ],
          note: "Débito: CLP 2,000,000 × 19% = CLP 380,000. Crédito: CLP 1,200,000 × 19% = CLP 228,000. IVA payable: CLP 380,000 − CLP 228,000 = CLP 152,000.",
        },
        { type: "h2", id: "remanente-de-credito-fiscal", text: "What happens if your crédito fiscal is larger than your débito?" },
        {
          type: "p",
          text: "This happens, for example, in a month when you bought equipment. You pay no IVA and the difference becomes a **remanente de crédito fiscal** (carry-forward credit): a balance in your favor added to next month's crédito, and so on until it is used up. A cash refund applies only in special cases defined by law, such as certain fixed-asset purchases or exports.",
        },
        {
          type: "p",
          text: "The law allows the remanente to be **adjusted** using the **UTM (unidad tributaria mensual, a monthly tax unit)**, a peso value updated every month in line with the IPC (Chile's consumer price index): the balance is divided by the UTM of the month in which you file the return where it arose, then multiplied by the UTM of the month in which you file the return where you use it. The SII explains this in [this FAQ](https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1926.htm) (in Spanish).",
        },
        {
          type: "example",
          title: "Example 2: a remanente carried to the next month (fictitious amounts)",
          rows: [
            { label: "Month 1 · débito (net sales CLP 1,000,000)", value: "CLP 190,000" },
            { label: "Month 1 · crédito (net purchases CLP 1,500,000)", value: "CLP 285,000" },
            { label: "Month 1 · IVA payable", value: "CLP 0" },
            { label: "Month 1 · remanente carried to next month", value: "CLP 95,000" },
            { label: "Month 2 · débito (net sales CLP 2,000,000)", value: "CLP 380,000" },
            { label: "Month 2 · crédito (net purchases CLP 1,000,000)", value: "CLP 190,000" },
            { label: "Month 2 · IVA payable, using the remanente", value: "CLP 95,000" },
          ],
          note: "Each débito and crédito is 19% of its net amount. Month 1: CLP 285,000 − CLP 190,000 = CLP 95,000 remanente. Month 2: CLP 380,000 − CLP 190,000 − CLP 95,000 = CLP 95,000. For simplicity, the UTM is assumed not to change between the two months; in practice, the adjustment can change the remanente's peso amount.",
        },
        {
          type: "h2",
          id: "que-documentos-dan-derecho-a-credito",
          text: "Which documents give you crédito fiscal, and which don't?",
        },
        {
          type: "p",
          text: "**They do**, if the purchase is for the business: your suppliers' invoices with IVA itemized, the notas de débito (debit notes) you receive, and IVA paid on imports. **As a general rule, these do not:**",
        },
        {
          type: "ul",
          items: [
            "**Boletas (consumer receipts)**: the crédito requires an invoice with IVA shown separately.",
            "**Personal purchases or purchases unrelated to your giro**, even with an invoice. Through a resolution issued in December 2024, the SII stepped up checks at supermarkets and restaurants: personal purchases there call for a boleta.",
            "**Purchases used for IVA-exempt or non-taxed sales.** If part of your sales carry IVA and part are exempt, the crédito on shared purchases is calculated proportionally.",
            "**Cars, station wagons and similar vehicles**, and their fuel, spare parts and repairs, with exceptions (for example, if your business is selling or renting them).",
            "**False or unreliable invoices, or invoices that do not meet legal requirements**, or those issued by someone who is not an IVA taxpayer.",
          ],
        },
        {
          type: "p",
          text: "If you issue **boletas de honorarios** (fee receipts), the SII states that you cannot recover the IVA on your purchases, because that right belongs to primera categoría taxpayers (those taxed as a business, not on fees) whose sales or services carry IVA. See [withholding on fee receipts](/blog/retencion-boletas-de-honorarios-2026).",
        },
        { type: "h2", id: "notas-de-credito-y-debito", text: "How do credit notes and debit notes affect IVA?" },
        {
          type: "p",
          text: "A **nota de crédito** (credit note) reduces an invoice already issued (later discounts, returns, cancelled services) and a **nota de débito** (debit note) increases it. Whoever issues a credit note lowers their débito; whoever receives it lowers their crédito. Debit notes work the other way: they raise the issuer's débito and the recipient's crédito.",
        },
        {
          type: "p",
          text: "Example: you sold CLP 500,000 net plus CLP 95,000 of IVA and half is returned. The credit note carries CLP 47,500 of IVA (CLP 250,000 × 19%): your débito drops by CLP 47,500 and your customer's crédito drops by the same amount. Watch the deadlines: to deduct the IVA on returned goods, the law requires the return to happen within six months of delivery.",
        },
        { type: "h2", id: "errores-comunes", text: "What are the most common crédito fiscal mistakes?" },
        {
          type: "ul",
          items: [
            "**Claiming IVA on personal or non-business purchases.** It is not crédito fiscal and the SII can challenge it.",
            "**Asking for a boleta on business purchases.** Without an invoice, you lose that crédito.",
            "**Losing invoices or recording them late.** The law lets you use that crédito in the two following months only if you received or recorded the invoice late for a reason outside your control.",
            "**Forgetting credit notes you received**, which reduce your crédito.",
            "**Not carrying the remanente forward** to the next F29: you would pay more IVA than you owe.",
          ],
        },
        { type: "h2", id: "como-te-ayuda-tesorero", text: "How does Tesorero.ai help with IVA?" },
        {
          type: "p",
          text: "Each month, Tesorero.ai prepares a **draft** of your F29 with the débito, crédito and remanente calculated from your documents. An accountant from **FyR Consultores y Auditores** reviews and validates every figure, and FyR files the return with the SII, with your authorization, outside the platform. [Get a quote from FyR](/cotizador) or [see the plans](/planes).",
        },
      ],
      faq: [
        {
          q: "What is the IVA (VAT) rate in Chile in 2026?",
          a: "The rate is 19% of the taxable base, under article 14 of the Ley sobre Impuesto a las Ventas y Servicios (Decree Law 825). Both débito and crédito fiscal are calculated at that rate.",
        },
        {
          q: "How is the IVA payable calculated?",
          a: "Take your débito fiscal (the IVA on your sales), subtract your crédito fiscal (the IVA on business purchases with an invoice) and any remanente from the previous month. If the result is positive, that is the IVA payable on the [F29](/blog/que-es-el-f29).",
        },
        {
          q: "Does a boleta (receipt) give you crédito fiscal?",
          a: "As a general rule, no. Crédito fiscal requires an invoice with IVA itemized and a purchase related to your business activity. If you buy for the business, ask for a factura.",
        },
        {
          q: "What is a remanente de crédito fiscal?",
          a: "It is the balance in your favor left when the month's crédito fiscal exceeds the débito. It is added to the next month's crédito, and the law allows it to be adjusted using the UTM (monthly tax unit).",
        },
        {
          q: "Can I use the IVA on personal purchases as crédito fiscal?",
          a: "No. Only purchases related to your business activity give you crédito. For personal purchases, you should ask for a boleta.",
        },
      ],
    },
  },
};
