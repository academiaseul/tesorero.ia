import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "../cn";

const control =
  "w-full rounded-[10px] border border-line bg-white px-3 text-sm text-forest-900 placeholder:text-ink-subtle " +
  "focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-mint-300 disabled:bg-forest-50";

export function Field({ label, hint, error, children, htmlFor }: {
  label: string; hint?: ReactNode; error?: string | null; children: ReactNode; htmlFor: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-forest-900">{label}</label>
      {children}
      {error ? <p className="text-xs text-danger-700" role="alert">{error}</p>
        : hint ? <p className="text-xs text-ink-subtle">{hint}</p> : null}
    </div>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, "h-10", className)} {...props} />;
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(control, "h-10", className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, "py-2", className)} {...props} />;
}
