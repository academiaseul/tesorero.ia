"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, UserRound } from "lucide-react";
import { Badge, Button, Card, cn } from "@tesorero/ui";

type Msg = { role: "user" | "assistant"; text: string; handoff?: boolean; tools?: string[] };

const SUGGESTIONS = ["¿Cuánto vendí este mes?", "¿Cuánto IVA tengo que pagar?", "¿Me faltan documentos?", "¿Me conviene cambiarme de régimen?"];
const TOOL_LABEL: Record<string, string> = {
  f29_draft: "Borrador F29", period_summary: "Resumen del mes", pending_documents: "Documentos", my_accountant: "Tu contador",
};

export function Chat({ period, firstName }: { period: string; firstName: string }) {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: `¡Hola, ${firstName}! Pregúntame por tus ventas, gastos, IVA del mes o documentos pendientes.` },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: message }]);
    setBusy(true);
    try {
      const res = await fetch("/bff/assistant/chat", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, period }),
      });
      const data = await res.json();
      setMessages((m) => [...m, res.ok
        ? { role: "assistant", text: data.text, handoff: data.handoff, tools: data.tools_used }
        : { role: "assistant", text: "No pude responder ahora. Inténtalo de nuevo." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="flex h-[min(640px,75vh)] flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto p-5" aria-live="polite" aria-busy={busy}>
        {messages.map((m, i) => (
          <div key={i} className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}>
            <span aria-hidden className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full", m.role === "user" ? "bg-forest-50 text-forest-800" : "bg-forest-900 text-mint-500")}>
              {m.role === "user" ? <UserRound className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </span>
            <div className={cn("max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed", m.role === "user" ? "bg-forest-900 text-white" : "bg-canvas")}>
              <span className="sr-only">{m.role === "user" ? "Tú: " : "Asistente: "}</span>
              {m.text}
              {m.tools?.length || m.handoff ? (
                <div className="mt-2 flex flex-wrap gap-1">
                  {m.tools?.map((t) => <Badge key={t} tone="mint">Fuente: {TOOL_LABEL[t] ?? t}</Badge>)}
                  {m.handoff ? <Badge tone="info">Derivado a tu contador</Badge> : null}
                </div>
              ) : null}
            </div>
          </div>
        ))}
        {busy ? <p className="pl-11 text-sm text-ink-subtle">Consultando tu contabilidad…</p> : null}
        <div ref={end} />
      </div>
      <div className="border-t border-line p-4">
        <div className="mb-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => send(s)} disabled={busy} className="rounded-full border border-line px-3 py-1 text-xs text-ink-muted hover:border-forest-600 hover:text-forest-900">{s}</button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2">
          <label htmlFor="chat-input" className="sr-only">Escribe tu pregunta</label>
          <input id="chat-input" value={input} onChange={(e) => setInput(e.target.value)} maxLength={1000}
            placeholder="Escribe tu pregunta…" autoComplete="off"
            className="h-11 flex-1 rounded-xl border border-line px-4 text-sm focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-mint-300" />
          <Button type="submit" size="lg" className="h-11 w-11 px-0" disabled={busy || !input.trim()} aria-label="Enviar"><ArrowUp className="h-4 w-4" /></Button>
        </form>
        <p className="mt-2 text-xs text-ink-subtle">Las cifras vienen solo de tu contabilidad. El asistente no entrega asesoría tributaria.</p>
      </div>
    </Card>
  );
}
