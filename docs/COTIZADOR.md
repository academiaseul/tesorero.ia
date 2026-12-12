# Cotizador — Plan Contabilidad Simplificada (FyR)

Source of truth: FyR's own online quote tool, https://cotizador-fyr.netlify.app/ (shared by Eduardo Arce, FyR,
read on 11-12-2026). Tesorero.ai re-implements the same commercial rules; it does not copy that page's code.
Prices are FyR business data, not client data, so they may live in the repo.

Implementation: `apps/tesorero/src/lib/quote.ts` (pure, integer maths) · page `/cotizador` · tests
`apps/tesorero/src/lib/__tests__/quote.test.ts` pin every price and rule below.

## Units

All amounts are integers in **hundredths of UF** (`150` = 1,50 UF) and are always shown with 2 decimals
(`ufc()`; es `1,50 UF`, en `1.50 UF`), per the project rule. All services are **exentos de IVA**.
The UF used is the one at the billing date; the tool never converts to CLP.

## Catalogue

| id | Servicio | Precio | Unidad | Cantidad |
|---|---|---|---|---|
| plan | Plan Contabilidad Simplificada | 1,50 UF | mensual | — (fixed 1) |
| rem | Remuneraciones | 0,40 UF | mensual · por trabajador | trabajadores (editable) |
| prev | Previred | 0,30 UF | mensual · por trabajador | = trabajadores (locked) |
| dt | Registro electrónico laboral (DT) | 0,10 UF | mensual · por trabajador | = trabajadores (locked) |
| f22 | F22 + DDJJ empresa | 6,00 UF | anual | editable |
| bal | Balance anual | 6,00 UF | anual | editable |
| ctr | Contrato de trabajo | 0,50 UF | por evento | editable |
| anx | Anexo de contrato | 0,50 UF | por evento | editable |
| fin | Finiquito | 2 UF | por evento | editable |
| ini | Inicio de actividades | 2 UF | por evento | editable |
| ver | Verificación de actividad | 2 UF | por evento | editable |
| dom | Cambio de domicilio tributario | 2 UF | por evento | editable |
| giro | Modificación o ampliación de giro | 2 UF | por evento | editable |

## Rules

1. Default selection: only the Plan. Workers = 1, every quantity = 1.
2. Quantities are integers clamped to **1…9999** (empty, non-numeric or < 1 becomes 1).
3. **Previred** can only be selected, and only counts, when **Remuneraciones** is selected.
4. **Registro electrónico laboral (DT)** can only be selected, and only counts, when Remuneraciones is selected
   **and workers ≥ 5**. If workers drop below 5 it stops counting; back to ≥ 5 it counts again (the choice is kept,
   shown as "selected, charged from 5 workers"). It can always be unselected.
5. Unselecting Remuneraciones also unselects Previred and DT.
6. Previred and DT always use the Remuneraciones worker count.
7. Two separate totals: **Total mensual** (plan + monthly services) and **Total otros servicios** (annual/per-event,
   charged once when each service is delivered — never part of the monthly fee).
8. "Contratación mínima: 6 meses" applies when the Plan is in the quote.
9. Plan requirements: contabilidad simplificada · venta anual hasta UF 1.300 · contratación mínima 6 meses.

## Example (from FyR's own screenshot)

Plan + Remuneraciones × 12 + Previred × 12 + DT × 12 = 1,50 + 4,80 + 3,60 + 1,20 = **11,10 UF / mes**.
(FyR's own page prints it as "11,1 UF"; Tesorero.ai shows the same amount with the 2-decimal rule.)

## Privacy

Client fields (RUT, razón social, contacto…) are optional, stay in the browser, and are only used to build the
PDF, WhatsApp or e-mail message that the user sends themselves. Nothing is sent to the Tesorero.ai API.

Unlike the rest of the prototype, this page shows **real** FyR prices and **real** FyR contact channels (phone,
WhatsApp, e-mail), so it does not use the generic "Datos ficticios" banner. Its banner says the prices and
channels are FyR's and that typed data only reaches FyR if the user sends it. Typed values are stripped of
WhatsApp formatting characters; long e-mails fall back to a compact body that points to the PDF.

## Contact inbox

Quote requests (the "Correo" button) go to `CONTACT_INBOX` in `lib/fyr.ts`: FyR's inbox by default, or the
address in `NEXT_PUBLIC_CONTACT_EMAIL` once it is set. The planned value is **info@tesorero.ai**, to be set in
Vercel only after the domain and the mailbox exist (otherwise quotes would bounce or reach whoever controls the
domain). When the inbox is not FyR's, FyR is copied on every request. The share box's optional copy and a footer
contact link use the same inbox. `NEXT_PUBLIC_` values are inlined at build time: redeploy after changing it.

## Languages

Spanish (default) and English. Service names, plain-language notes, units and the quote message live in
`SERVICE_TEXT`, `UNIT_TEXT`, `PLAN_INCLUDES`, `PLAN_REQUIREMENTS` and `QUOTE_TEXT` in `quote.ts`; page copy in
`app/(marketing)/cotizador/messages.ts`. The engine itself is language-neutral.
