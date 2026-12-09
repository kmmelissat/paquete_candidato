import type { ReactNode } from "react";

/** Etiqueta de código de categoría o subcategoría. */
export function Badge({ children, size = "md" }: { children: ReactNode; size?: "sm" | "md" }) {
  return (
    <span
      className={`rounded-full bg-brand-subtle text-[12px] font-semibold text-brand-on-subtle ${size === "sm" ? "px-2 py-0.5" : "px-2.5 py-1"}`}
    >
      {children}
    </span>
  );
}
