"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Button, Callout, type ButtonVariant } from "@tesorero/ui";
import type { ActionState } from "@/app/actions";

/** Wraps a server action so its result shows inline (and is announced to screen readers). */
export function ActionForm({ action, children, className }: {
  action: (s: ActionState, f: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
}) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form action={formAction} className={className}>
      {children}
      <div aria-live="polite" className="mt-3 w-full empty:hidden">
        {state?.error ? <Callout tone="warn">{state.error}</Callout> : null}
        {state?.ok ? <Callout tone="mint">{state.ok}</Callout> : null}
      </div>
    </form>
  );
}

export function SubmitButton({ children, pendingLabel, variant, size, className, disabled }: {
  children: React.ReactNode; pendingLabel?: string; variant?: ButtonVariant; size?: "sm" | "md" | "lg";
  className?: string; disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} size={size} className={className} disabled={disabled || pending} aria-busy={pending}>
      {pending && pendingLabel ? pendingLabel : children}
    </Button>
  );
}
