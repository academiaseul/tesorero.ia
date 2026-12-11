import { cn } from "@tesorero/ui";

const L = {
  verde: { cls: "bg-mint-500", label: "Al día" },
  amarillo: { cls: "bg-[#f2b53a]", label: "Requiere atención" },
  rojo: { cls: "bg-[#e0553f]", label: "Pendiente" },
};

export function Light({ value }: { value: keyof typeof L }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <i aria-hidden className={cn("h-2.5 w-2.5 rounded-full", L[value].cls)} />
      {L[value].label}
    </span>
  );
}
