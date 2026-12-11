"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud } from "lucide-react";
import { Button, Callout, Card, Field, Select, cn, Typewriter } from "@tesorero/ui";

const ACCEPT = ".pdf,.xml,.png,.jpg,.jpeg";

export function Uploader({ period }: { period: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState("factura");
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "mint" | "warn"; text: string } | null>(null);

  async function upload() {
    if (!file) return;
    setBusy(true);
    setMsg(null);
    const body = new FormData();
    body.append("file", file);
    body.append("category", category);
    body.append("period", period);
    const res = await fetch("/bff/documents", { method: "POST", body });
    setBusy(false);
    if (res.ok) {
      setMsg({ tone: "mint", text: `${file.name} quedó en revisión de tu contador.` });
      setFile(null);
      if (input.current) input.current.value = "";
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setMsg({ tone: "warn", text: typeof data.detail === "string" ? data.detail : "No pudimos subir el archivo." });
    }
  }

  return (
    <Card className="p-5">
      <h2 className="font-semibold"><Typewriter text="Subir documento" speed={30} /></h2>
      <label
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); setFile(e.dataTransfer.files[0] ?? null); }}
        className={cn("mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition",
          drag ? "border-mint-700 bg-mint-100/50" : "border-line hover:border-forest-600")}>
        <UploadCloud className="h-7 w-7 text-forest-600" aria-hidden />
        <span className="mt-2 text-sm font-medium">{file ? file.name : "Arrastra o elige un archivo"}</span>
        <span className="mt-1 text-xs text-ink-subtle">PDF, XML, PNG o JPG · máximo 10 MB</span>
        <input ref={input} type="file" accept={ACCEPT} className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </label>
      <div className="mt-4">
        <Field label="Tipo de documento" htmlFor="doc-cat">
          <Select id="doc-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="factura">Factura</option>
            <option value="boleta">Boleta</option>
            <option value="honorarios">Boleta de honorarios</option>
            <option value="cartola">Cartola bancaria</option>
            <option value="contrato">Contrato</option>
            <option value="otro">Otro</option>
          </Select>
        </Field>
      </div>
      <Button className="mt-4 w-full" disabled={!file || busy} onClick={upload}>{busy ? "Subiendo…" : "Subir documento"}</Button>
      <div aria-live="polite" className="mt-3 empty:hidden">{msg ? <Callout tone={msg.tone}>{msg.text}</Callout> : null}</div>
      <p className="mt-4 text-xs text-ink-subtle">Usa solo documentos ficticios en esta demo.</p>
    </Card>
  );
}
