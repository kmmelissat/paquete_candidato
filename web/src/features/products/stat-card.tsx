import type { ReactNode } from "react";

/** Tarjeta de resumen: ícono en un cuadro, etiqueta y número. */
export function StatCard({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-[16px] border border-line bg-surface p-5">
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-brand-subtle text-brand-on-subtle"
      >
        {icon}
      </span>
      <div>
        <p className="text-[13px] text-fg-muted">{label}</p>
        <p className="text-[24px] font-bold leading-8 text-fg">{value.toLocaleString("es-SV")}</p>
      </div>
    </div>
  );
}
