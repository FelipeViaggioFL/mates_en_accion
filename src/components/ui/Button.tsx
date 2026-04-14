import { forwardRef, type ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const variantClass: Record<Variant, string> = {
  primary:
    "bg-bunker-accent text-black hover:brightness-110 disabled:opacity-50 shadow-[0_0_0_1px_rgba(246,255,77,0.4)]",
  secondary:
    "bg-bunker-panel text-bunker-text border border-bunker-border hover:border-bunker-accent disabled:opacity-50",
  ghost: "text-bunker-text hover:bg-bunker-panel",
  danger: "bg-bunker-bad text-black hover:brightness-110 disabled:opacity-50",
};

// Single source of truth for button styling. All feature modules import this
// instead of re-styling buttons locally, so the visual language stays uniform.
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", className = "", type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold uppercase tracking-wide transition active:scale-[0.98] ${variantClass[variant]} ${className}`}
      {...rest}
    />
  );
});
