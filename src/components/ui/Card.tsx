import type { HTMLAttributes } from "react";

export function Card({ className = "", ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-lg border border-bunker-border bg-bunker-panel p-4 shadow-[0_1px_0_0_rgba(255,255,255,0.02)_inset] ${className}`}
      {...rest}
    />
  );
}
