# Demo script (5 minutes)

All data is fictitious. Start the stack as described in the README, then open http://localhost:3000.

## 1. Public site (45 s)
1. Landing page: point out the value proposition, "Plan Esencial desde 1,50 UF al mes, exento de IVA", FyR backing and the trust section ("La IA propone, tu contador decide").
2. **Planes** shows three plans, all with FyR review included. **Cotizar** opens FyR's quote builder. It starts with **Datos del cliente** in FyR's own order (RUT, razón social, giro, dirección, comuna, ciudad, celular, email, contacto) plus the quote date: the company data FyR uses for the SII. It is optional and never stored. Add Remuneraciones × 12 with Previred and DT to get FyR's own example, 11,10 UF / mes, then try the PDF or WhatsApp buttons.
   Copy the quote link from **Compartir cotización** and open it in another tab: the same quote loads. Type any e-mail in **Enviar por correo** to open your mail app with the quote.
   Switch **ES | EN** in the header (or open any page with `?lang=en`) to show the English version of the public site. The site opens in Spanish; English stays while you browse and resets after an hour without activity.
   **Blog** (header on wide screens, and the footer) has four articles on the F29, IVA, the honorarios withholding and inicio de actividades, each with its official sources and an "en revisión por FyR" notice.
3. **Comenzar** opens the registration form. It validates the RUT check digit, asks for the company's address, comuna, ciudad and an optional mobile (all fictitious in the demo), and never asks for SII or bank credentials. Optionally register a fictitious company (for example `76.555.444-6`, `Av. Ficticia 1234`, `+56 9 0000 0199`). You land on an empty dashboard with a FyR accountant already assigned.

## 2. Client: Valentina Rojas, Mi Empresa Demo SpA (2 min)
1. Go to **Ingresar** and choose *Valentina Rojas*.
2. **Resumen** shows this month's ingresos, gastos and resultado simple, six months of activity, and the monthly closing card with the F29 total.
3. **Movimientos**: switch months and filter by type. Click **Agregar movimiento**: IVA is computed by the system and cannot be typed in. Use **Sincronizar** to run the mock Emisso import, which is idempotent.
4. **Documentos**: upload a PDF. The file type is checked by its content, and the document appears as "En revisión".
5. **Impuestos**: the November F29 explained line by line in plain Spanish, with a "pendiente de validación FyR" warning. Click **Enviar a mi contador**. The status moves to "Tu contador revisa" and the period is locked.
6. **Asistente IA**: ask "¿Cuánto IVA tengo que pagar?" and get engine figures with their source. Then ask "¿Me conviene cambiarme de régimen?" and the question is handed off to the accountant.

## 3. Accountant: María Fuentes, FyR (1.5 min)
1. Go to **Ingresar** and choose *María Fuentes*.
2. **Cartera** shows a traffic light per client, the F29 status, totals and pending documents. María only sees her four assigned clients.
3. Open **Mi Empresa Demo SpA**. The header shows the company's address and mobile. Each F29 line expands to its supporting documents. Approve it. The approval is bound to the data fingerprint (`input_hash`): if the movements change, approval is blocked.
4. Register the declaration with a fictitious folio. **The system never files with the SII.**
5. **Cola de revisión**: return another client's F29 with a comment. That client sees the comment in Impuestos.

## 4. Administration (45 s)
1. Go to **Ingresar** and choose *Administración Tesorero*.
2. **Empresas**: assign accountants. Note that admins *cannot* read client books, and the database enforces this.
3. **Integraciones** shows only the mock Emisso adapter as connected. SII, bancos and Previred are not connected.
4. **Auditoría** lists every login, submission, approval and handoff with actor, data fingerprint and rule version.

Reset the demo data: `cd services/api && uv run python -m app.seed --reset`
