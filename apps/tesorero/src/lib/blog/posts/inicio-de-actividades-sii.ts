import type { Post } from "../types";

/**
 * Inicio de actividades ante el SII. Facts checked on 11-12-2026 against the official sources listed in
 * `sources` (Circular N° 38 de 2025 with the text of arts. 68 and 89, SII help guide and FAQs, art. 97,
 * UTM table 2026). Pending FyR review.
 */
export const inicioDeActividadesSii: Post = {
  slug: "inicio-de-actividades-sii",
  category: "empresa",
  published: "2026-12-11",
  updated: "2026-12-11",
  readingMinutes: 7,
  review: { status: "pending" },
  sources: [
    {
      title: "Circular N° 38, del 30 de abril de 2025: instrucciones sobre la obtención de RUT y aviso de inicio de actividades",
      url: "https://www.sii.cl/normativa_legislacion/circulares/2025/circu38.pdf",
      publisher: "SII",
    },
    {
      title: "Guía de ayuda: Inicio de actividades personas naturales, jurídicas y otras",
      url: "https://www.sii.cl/servicios_online/guia_ayuda_inicio_persona_natural_juridica.pdf",
      publisher: "SII",
    },
    {
      title: "¿Cuál es el plazo que tiene una sociedad para dar aviso de Inicio de Actividades ante el SII?",
      url: "https://www.sii.cl/preguntas_frecuentes/rut_inicio_actividades/001_105_1156.htm",
      publisher: "SII",
    },
    {
      title: "¿Se debe cancelar algún valor al dar aviso de Inicio de Actividades ante el SII?",
      url: "https://www.sii.cl/preguntas_frecuentes/rut_inicio_actividades/001_105_2030.htm",
      publisher: "SII",
    },
    {
      title: "Decreto Ley N° 830, Código Tributario",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=6374",
      publisher: "BCN",
    },
    {
      title: "Código Tributario, artículo 97",
      url: "https://homer.sii.cl/sacn/articulos/JAC173.pdf",
      publisher: "SII",
    },
    {
      title: "UTM - UTA - IPC 2026",
      url: "https://www.sii.cl/valores_y_fechas/utm/utm2026.htm",
      publisher: "SII",
    },
    {
      title: "Nuevos contribuyentes: Boleta de Venta y Servicio y Factura Electrónica",
      url: "https://www.sii.cl/ayudas/nuevos_contribuyentes/boleta-vys-facturador.html",
      publisher: "SII",
    },
    {
      title: "Nuevos contribuyentes: Boleta de honorarios",
      url: "https://www.sii.cl/ayudas/nuevos_contribuyentes/boleta-honorarios.html",
      publisher: "SII",
    },
    {
      title: "Preguntas Frecuentes del Registro de Compras y Ventas",
      url: "https://www.sii.cl/ayudas/ayudas_por_servicios/rcv_faqs.pdf",
      publisher: "SII",
    },
    {
      title: "Portal Emprendedor SII: 4 puntos claves",
      url: "https://www.sii.cl/portales/emprendedor/4puntos_claves.html",
      publisher: "SII",
    },
    {
      title: "¿Hay que declarar, obligatoriamente, el Formulario 29 de Declaración Mensual y Pago Simultáneo aunque no se tenga movimiento?",
      url: "https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1053.htm",
      publisher: "SII",
    },
    {
      title: "¿Quiénes pueden usar el Sistema de Emisión de Boletas del SII?",
      url: "https://www.sii.cl/preguntas_frecuentes/bol_electr_vtas_serv/001_380_7799.htm",
      publisher: "SII",
    },
    {
      title: "Aspectos generales de la nueva Ley de Factura Electrónica (Ley 20.727 de 2014)",
      url: "https://www.sii.cl/factura_electronica/ley/sistemas_para_facturar.htm",
      publisher: "SII",
    },
    {
      title: "Inicio de actividades y formalización de negocios en Chile (SII Educa)",
      url: "https://www.sii.cl/siieduca/aprende-con-nosotros/inicio-de-actividades-y-formalizacion-de-un-negocio.html",
      publisher: "SII",
    },
  ],
  content: {
    es: {
      title: "Inicio de actividades SII: qué es, plazo y cómo hacerlo",
      description:
        "Qué es el inicio de actividades en el SII, quién debe hacerlo, el plazo legal de dos meses y cómo declararlo por internet paso a paso, sin errores comunes.",
      excerpt:
        "Si vas a empezar a vender o a emitir boletas de honorarios, tienes que avisarle al SII. Te explicamos quién debe hacerlo, el plazo y cómo se hace por internet.",
      body: [
        {
          type: "p",
          text: "Si vas a empezar a vender, prestar servicios o emitir boletas de honorarios en Chile, uno de tus primeros trámites es el **inicio de actividades** ante el SII (Servicio de Impuestos Internos). Te explicamos qué es, quién debe hacerlo, el plazo, cómo se hace por internet y los errores más comunes.",
        },
        { type: "h2", id: "que-es-el-inicio-de-actividades", text: "¿Qué es el inicio de actividades en el SII?" },
        {
          type: "p",
          text: "Es una **declaración jurada** (una declaración formal de cuya veracidad respondes) con la que le avisas al SII que comenzaste un negocio o un trabajo independiente que puede generar impuestos. La exige el artículo 68 del Código Tributario y el SII la explica en su [Circular N° 38 de 2025](https://www.sii.cl/normativa_legislacion/circulares/2025/circu38.pdf). En ella informas, entre otros datos, la fecha en que empezaste, tus actividades y tu domicilio. Ante el SII, el trámite es **gratuito**.",
        },
        {
          type: "p",
          text: "No es lo mismo que constituir una sociedad: crear legalmente una empresa y obtener su RUT (Rol Único Tributario, el número que identifica a cada contribuyente) es un paso distinto, que va antes.",
        },
        {
          type: "p",
          text: "Además, otras instituciones pueden pedirte que lo acredites: el Código Tributario obliga a organismos públicos, municipalidades, bancos, operadores de medios de pago electrónico y plataformas digitales a exigirlo en distintos casos.",
        },
        { type: "h2", id: "quien-debe-hacer-inicio-de-actividades", text: "¿Quién debe hacer inicio de actividades?" },
        {
          type: "p",
          text: "Según el SII, las personas naturales (individuos), las sociedades y otras entidades que empiecen una actividad comercial o profesional que pueda generar rentas de **primera o segunda categoría** de la Ley sobre Impuesto a la Renta. En simple:",
        },
        {
          type: "ul",
          items: [
            "**Primera categoría:** rentas de negocios y empresas, como comercio, industria o servicios. Por ejemplo, abrir un almacén o vender productos por internet.",
            "**Segunda categoría:** rentas del trabajo independiente, que se cobran con **boletas de honorarios** (el documento con que un independiente cobra sus servicios). Para emitirlas, el SII exige inicio de actividades de segunda categoría.",
          ],
        },
        {
          type: "p",
          text: "Si solo recibes sueldo con contrato de trabajo, esa renta no está entre las que menciona el artículo 68. El trámite se vuelve necesario cuando, además, empiezas algo por tu cuenta.",
        },
        { type: "h2", id: "plazo-inicio-de-actividades", text: "¿Cuál es el plazo para hacer inicio de actividades?" },
        {
          type: "p",
          text: "Tienes **dos meses**: la declaración se presenta dentro de los dos meses siguientes al mes en que comienzas tus actividades. En el ejemplo del propio SII, quien empezó el 12-03-2025 tenía plazo hasta el 31-05-2025.",
        },
        {
          type: "p",
          text: "Ojo: no empiezas solo con tu primera venta. Para el SII, cuenta el primer acto que puede generar rentas afectas a impuesto, o cualquier obligación o gasto que muestre que el negocio ya partió.",
        },
        {
          type: "example",
          title: "Ejemplo: cuándo vence tu plazo",
          rows: [
            { label: "Fecha de inicio de tus actividades", value: "14-12-2026" },
            { label: "Mes de inicio", value: "Diciembre de 2026" },
            { label: "Los dos meses siguientes", value: "Enero y febrero de 2027" },
            { label: "Plazo para declarar", value: "Hasta el 28-02-2027" },
          ],
          note: "Fechas ficticias. Regla: dentro de los dos meses siguientes al mes de inicio. Diciembre de 2026 + 2 meses = febrero de 2027; el plazo termina el último día de ese mes, que en 2027 tiene 28 días.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Si no lo haces a tiempo",
          text: "No hacer el inicio de actividades, o hacerlo tarde, se sanciona según el artículo 97 N° 1 del Código Tributario con una multa de una UTM a una UTA (unidad tributaria mensual y anual, valores en pesos que publica el SII; 1 UTA = 12 UTM). Como referencia, con la UTM de diciembre de 2026 ($72.802), el rango va de $72.802 a $873.624 ($72.802 × 12).",
        },
        { type: "h2", id: "como-hacer-inicio-de-actividades", text: "¿Cómo se hace el inicio de actividades por internet?" },
        {
          type: "p",
          text: "La regla general es hacerlo por internet, en sii.cl; en oficinas del SII, solo en casos excepcionales, como lugares sin cobertura de internet. Según la [guía de ayuda del SII](https://www.sii.cl/servicios_online/guia_ayuda_inicio_persona_natural_juridica.pdf), para hacerlo en línea como persona natural debes ser chileno o extranjero con residencia, mayor de 18 años, y tener **Clave Tributaria** (tu contraseña personal del sitio del SII); para ingresar, también se acepta la Clave Única (la clave del Estado para trámites en línea). Si eres extranjero hay reglas especiales: por ejemplo, el SII indica que el inicio en primera categoría de una persona extranjera se pide con una petición administrativa. Los pasos generales son:",
        },
        {
          type: "ol",
          items: [
            "**Ingresa** a Servicios online > RUT e Inicio de actividades > Inicio de actividades (así lo ubica la guía), con tu Clave Tributaria o Clave Única.",
            "**Indica el RUT** de quien inicia: el tuyo, o el de la sociedad si es una empresa (lo hace su representante legal).",
            "**Declara la fecha de inicio y tus actividades:** describe lo que harás, elige tu configuración tributaria (primera categoría afecta o exenta de IVA, el impuesto al valor agregado, o segunda categoría) y selecciona tus **códigos de actividad económica**, el listado oficial que el SII comparte con el INE para clasificar cada giro (el rubro de tu negocio).",
            "**Informa el capital inicial**, si es primera categoría.",
            "**Declara tu domicilio:** en primera categoría, el rol de avalúo (el número que identifica la propiedad) y la comuna; si el inmueble no es tuyo, si es arrendado, cedido o en usufructo, y el RUT del dueño. Registra un correo: ahí llegará tu certificado.",
            "**Revisa el resumen, acepta y adjunta** los documentos que pida el sistema (por ejemplo, para acreditar domicilio o título profesional). Al terminar, obtienes tu certificado de inicio de actividades.",
          ],
        },
        { type: "h2", id: "que-viene-despues", text: "¿Qué viene después del inicio de actividades?" },
        {
          type: "ul",
          items: [
            "**Elegir régimen tributario** (primera categoría), como el Régimen General, Pro Pyme General o Pro Pyme Transparente: tienes dos meses desde que declaraste el inicio. Si no lo informas, el SII te asigna uno por defecto.",
            "**Pedir la verificación de actividad** si quedaste afecto a IVA y emitirás documentos que dan derecho a crédito fiscal, como facturas (el crédito fiscal es el IVA de sus compras que tus clientes pueden descontar). Más en [IVA débito y crédito fiscal](/blog/iva-debito-y-credito-fiscal).",
            "**Emitir documentos electrónicos:** boletas y facturas electrónicas en primera categoría (el SII ofrece un sistema de facturación gratuito) o boletas de honorarios electrónicas si eres independiente; revisa cómo funciona su [retención](/blog/retencion-boletas-de-honorarios-2026).",
            "**Declarar el F29**, la declaración mensual de IVA y otros impuestos: si estás afecto a IVA, el SII indica que debes presentarlo en todos los períodos, incluso sin movimiento. Te lo explicamos en [qué es el F29](/blog/que-es-el-f29).",
            "**Revisar tus ventas en el Registro de Compras y Ventas (RCV):** ahí quedan tus boletas y facturas electrónicas, y con esa información el SII prepara una propuesta de declaración de IVA.",
            "**Avisar los cambios** de domicilio, actividades u otros datos dentro de los dos meses siguientes al cambio.",
          ],
        },
        { type: "h2", id: "errores-comunes", text: "¿Cuáles son los errores más comunes?" },
        {
          type: "ul",
          items: [
            "**Códigos de actividad mal elegidos.** Declara solo lo que ya haces: el SII pide no incluir actividades futuras, que puedes sumar después con una ampliación de giro. En una sociedad, deben calzar con su objeto social.",
            "**Un domicilio que no sirve.** Si arriendas, el SII advierte que el contrato no debe tener una cláusula de uso exclusivo habitacional: un inmueble con esa restricción no puede ser el domicilio de tu negocio. Si trabajas en más de un lugar, declara los demás como sucursales.",
            "**Contar mal el plazo:** tu fecha de inicio es tu primer acto o gasto del negocio, no el día en que te sientes listo.",
            "**Creer que constituir la sociedad basta:** el inicio de actividades es un trámite aparte.",
          ],
        },
        { type: "h2", id: "como-te-ayuda-fyr", text: "¿Cómo te puede ayudar FyR?" },
        {
          type: "p",
          text: "Si prefieres no hacerlo solo, FyR Consultores y Auditores ofrece el servicio de **Inicio de actividades**, y también verificación de actividad, cambio de domicilio y ampliación de giro: cotízalos en el [cotizador](/cotizador). Después, con los [planes de Tesorero.ai](/planes), la plataforma prepara cada mes un **borrador** de tu F29; un contador de FyR valida cada cifra y la presentación ante el SII la hacen personas (FyR, con tu autorización), fuera de la plataforma.",
        },
      ],
      faq: [
        {
          q: "¿Cuánto cuesta hacer inicio de actividades en el SII?",
          a: "Nada: el SII indica que el aviso de inicio de actividades y la obtención de RUT son gratuitos. Si contratas ayuda profesional, ese servicio sí tiene un costo, que puedes revisar en el [cotizador](/cotizador).",
        },
        {
          q: "¿Qué pasa si hago inicio de actividades fuera de plazo?",
          a: "El incumplimiento se sanciona según el artículo 97 N° 1 del Código Tributario, con una multa de una UTM a una UTA. Aun así, conviene regularizarlo cuanto antes: sin inicio de actividades no puedes emitir boletas ni facturas.",
        },
        {
          q: "¿Puedo hacer inicio de actividades sin tener una empresa?",
          a: "Sí. Una persona natural puede hacerlo con su propio RUT, tanto para un negocio (primera categoría) como para trabajar como independiente con boletas de honorarios (segunda categoría). No necesitas crear una sociedad.",
        },
        {
          q: "¿Necesito inicio de actividades para emitir boletas de honorarios?",
          a: "Sí. El SII exige tener inicio de actividades de segunda categoría para emitir boletas de honorarios electrónicas. El plazo es el mismo: dentro de los dos meses siguientes al mes en que empezaste.",
        },
        {
          q: "¿Puedo cambiar mis actividades o mi domicilio después?",
          a: "Sí. Puedes ampliar o modificar tus actividades y cambiar tu domicilio, pero debes informarlo al SII dentro de los dos meses siguientes al cambio. FyR también ofrece estos trámites en el [cotizador](/cotizador).",
        },
      ],
    },
    en: {
      title: "SII inicio de actividades: what it is, deadline, steps",
      description:
        "What Chile's SII inicio de actividades is, who must file it, the two-month deadline and how to file it online step by step, avoiding common mistakes.",
      excerpt:
        "If you are about to start selling or issuing fee receipts in Chile, you must notify the SII. Here is who has to do it, the deadline and how to do it online.",
      body: [
        {
          type: "p",
          text: "If you are about to start selling, providing services or issuing boletas de honorarios (fee receipts) in Chile, one of your first steps is the **inicio de actividades** (start-of-activities notice) with the SII (Servicio de Impuestos Internos, Chile's tax authority). Here is what it is, who must file it, the deadline, how to do it online and the most common mistakes.",
        },
        { type: "h2", id: "que-es-el-inicio-de-actividades", text: "What is the inicio de actividades with the SII?" },
        {
          type: "p",
          text: "It is a **declaración jurada** (a sworn statement, meaning you answer for its accuracy) in which you tell the SII that you have started a business or freelance work that may generate taxes. It is required by article 68 of the Código Tributario (Chile's Tax Code), and the SII explains it in its [Circular N° 38 of 2025](https://www.sii.cl/normativa_legislacion/circulares/2025/circu38.pdf). In it you report, among other details, the date you started, your activities and your domicilio (business address). Filing it with the SII is **free**.",
        },
        {
          type: "p",
          text: "It is not the same as incorporating a company: legally setting up a company and getting its RUT (Rol Único Tributario, the number that identifies every taxpayer) is a separate step that comes first.",
        },
        {
          type: "p",
          text: "Other institutions may also ask you to prove it: the Tax Code requires government bodies, municipalities, banks, electronic payment operators and digital platforms to demand it in various situations.",
        },
        { type: "h2", id: "quien-debe-hacer-inicio-de-actividades", text: "Who must file the inicio de actividades?" },
        {
          type: "p",
          text: "According to the SII, individuals (personas naturales), companies and other entities that start a commercial or professional activity that may generate **first- or second-category income** under the Ley sobre Impuesto a la Renta (Income Tax Law). In plain terms:",
        },
        {
          type: "ul",
          items: [
            "**First category (primera categoría):** income from businesses and companies, such as trade, industry or services. For example, opening a corner shop or selling products online.",
            "**Second category (segunda categoría):** income from independent work, charged through **boletas de honorarios** (the fee receipt a freelancer issues for their services). To issue them, the SII requires a second-category inicio de actividades.",
          ],
        },
        {
          type: "p",
          text: "If you only earn a salary under an employment contract, that income is not among those listed in article 68. The filing becomes necessary when you also start something of your own.",
        },
        { type: "h2", id: "plazo-inicio-de-actividades", text: "What is the deadline for the inicio de actividades?" },
        {
          type: "p",
          text: "You have **two months**: the statement must be filed within the two months following the month in which you start your activities. In the SII's own example, someone who started on 12-03-2025 had until 31-05-2025.",
        },
        {
          type: "p",
          text: "Note that you do not start only with your first sale. For the SII, what counts is the first act that may generate taxable income, or any obligation or expense showing that the business is already under way.",
        },
        {
          type: "example",
          title: "Example: when your deadline falls",
          rows: [
            { label: "Date your activities started", value: "14-12-2026" },
            { label: "Month of start", value: "December 2026" },
            { label: "The two following months", value: "January and February 2027" },
            { label: "Filing deadline", value: "By 28-02-2027" },
          ],
          note: "Fictitious dates. Rule: within the two months following the month of start. December 2026 + 2 months = February 2027; the deadline is the last day of that month, which has 28 days in 2027.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "If you miss the deadline",
          text: "Failing to file the inicio de actividades, or filing it late, is penalized under article 97 N° 1 of the Tax Code with a fine of one UTM to one UTA (unidad tributaria mensual and anual, peso-denominated units published by the SII; 1 UTA = 12 UTM). For reference, with the December 2026 UTM (CLP 72,802), the range runs from CLP 72,802 to CLP 873,624 (CLP 72,802 × 12).",
        },
        { type: "h2", id: "como-hacer-inicio-de-actividades", text: "How do you file the inicio de actividades online?" },
        {
          type: "p",
          text: "As a general rule it is done online, at sii.cl; at SII offices, only in exceptional cases, such as places without internet coverage. According to the [SII help guide](https://www.sii.cl/servicios_online/guia_ayuda_inicio_persona_natural_juridica.pdf), to do it online as an individual you must be a Chilean citizen or a foreign resident, over 18, and have a **Clave Tributaria** (your personal password for the SII website); to log in, Clave Única (the government's single sign-on password) is also accepted. Foreigners face special rules: for example, the SII states that a foreign individual's first-category inicio is requested through a petición administrativa (administrative request). The general steps are:",
        },
        {
          type: "ol",
          items: [
            "**Log in** to Servicios online > RUT e Inicio de actividades > Inicio de actividades (as the guide places it), with your Clave Tributaria or Clave Única.",
            "**Enter the RUT** of whoever is starting: yours, or the company's if it is a business (its legal representative files it).",
            "**Declare the start date and your activities:** describe what you will do, choose your tax setup (first category subject to or exempt from IVA, Chile's VAT, or second category) and select your **códigos de actividad económica** (economic activity codes), the official list the SII shares with the INE (Chile's statistics institute) to classify each giro (line of business).",
            "**Report your initial capital**, if it is first category.",
            "**Declare your domicilio:** for first category, the rol de avalúo (the number that identifies the property) and the comuna (municipality); if you do not own the property, whether it is rented, lent or held in usufruct, and the owner's RUT. Register an email address: that is where your certificate will arrive.",
            "**Review the summary, accept and attach** the documents the system asks for (for example, to prove your address or professional degree). When you finish, you get your inicio de actividades certificate.",
          ],
        },
        { type: "h2", id: "que-viene-despues", text: "What comes after the inicio de actividades?" },
        {
          type: "ul",
          items: [
            "**Choose a tax regime** (first category), such as the Régimen General, Pro Pyme General or Pro Pyme Transparente: you have two months from the date you filed your inicio. If you do not report one, the SII assigns one by default.",
            "**Request the verificación de actividad (activity verification)** if you are subject to IVA and will issue documents that give the right to crédito fiscal, such as facturas (invoices); crédito fiscal is the VAT on their purchases that your customers can deduct. More in [IVA débito y crédito fiscal](/blog/iva-debito-y-credito-fiscal).",
            "**Issue electronic documents:** electronic boletas (sales receipts) and facturas under first category (the SII offers a free invoicing system), or electronic boletas de honorarios if you are a freelancer; see how their [withholding](/blog/retencion-boletas-de-honorarios-2026) works.",
            "**File the F29**, the monthly return for IVA and other taxes: if you are subject to IVA, the SII states that you must file it for every period, even with no activity. We explain it in [what the F29 is](/blog/que-es-el-f29).",
            "**Check your sales in the Registro de Compras y Ventas (RCV, the purchase and sales register):** your electronic boletas and facturas are recorded there, and the SII uses that information to prepare a proposed VAT return.",
            "**Report changes** to your address, activities or other details within two months of the change.",
          ],
        },
        { type: "h2", id: "errores-comunes", text: "What are the most common mistakes?" },
        {
          type: "ul",
          items: [
            "**Wrong activity codes.** Declare only what you already do: the SII asks you not to include future activities, which you can add later through an ampliación de giro (extension of your line of business). For a company, they must match its objeto social (corporate purpose).",
            "**An address that does not work.** If you rent, the SII warns that the lease must not contain a uso exclusivo habitacional (residential use only) clause: a property with that restriction cannot be your business address. If you work in more than one place, declare the others as sucursales (branches).",
            "**Counting the deadline wrong:** your start date is your first business act or expense, not the day you feel ready.",
            "**Thinking that incorporating the company is enough:** the inicio de actividades is a separate procedure.",
          ],
        },
        { type: "h2", id: "como-te-ayuda-fyr", text: "How can FyR help?" },
        {
          type: "p",
          text: "If you would rather not do it alone, FyR Consultores y Auditores offers an **Inicio de actividades** service, plus activity verification, address change and extension of your line of business: get a quote in the [quote builder](/cotizador). After that, with the [Tesorero.ai plans](/planes), the platform prepares a **draft** of your F29 each month; a FyR accountant validates every figure, and the filing with the SII is done by people (FyR, with your authorization), outside the platform.",
        },
      ],
      faq: [
        {
          q: "How much does the inicio de actividades with the SII cost?",
          a: "Nothing: the SII states that the inicio de actividades notice and getting a RUT are free. If you hire professional help, that service does have a cost, which you can check in the [quote builder](/cotizador).",
        },
        {
          q: "What happens if I file the inicio de actividades late?",
          a: "Non-compliance is penalized under article 97 N° 1 of the Tax Code with a fine of one UTM to one UTA. Even so, it is best to catch up as soon as possible: without an inicio de actividades you cannot issue boletas or facturas.",
        },
        {
          q: "Can I file the inicio de actividades without having a company?",
          a: "Yes. An individual can file it with their own RUT, either for a business (first category) or to work as a freelancer issuing boletas de honorarios (second category). You do not need to set up a company.",
        },
        {
          q: "Do I need an inicio de actividades to issue boletas de honorarios?",
          a: "Yes. The SII requires a second-category inicio de actividades to issue electronic boletas de honorarios. The deadline is the same: within the two months following the month you started.",
        },
        {
          q: "Can I change my activities or my address later?",
          a: "Yes. You can extend or change your activities and change your address, but you must report it to the SII within the two months following the change. FyR also offers these procedures in the [quote builder](/cotizador).",
        },
      ],
    },
  },
};
