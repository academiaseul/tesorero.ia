import type { ButtonHTMLAttributes } from "react";
import { cn } from "../cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "dark" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-mint-500 text-forest-900 hover:bg-mint-400 shadow-[0_1px_0_rgb(16_40_32/0.12)]",
  secondary: "bg-white text-forest-900 border border-line hover:bg-forest-50",
  ghost: "text-forest-800 hover:bg-forest-50",
  dark: "bg-forest-900 text-white hover:bg-forest-800",
  danger: "bg-white text-danger-700 border border-danger-100 hover:bg-danger-100",
};
const SIZES: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-[10px] font-medium transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-50",
    VARIANTS[variant], SIZES[size], className,
  );
}

export function Button({
  variant = "primary", size = "md", className, type = "button", ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}
