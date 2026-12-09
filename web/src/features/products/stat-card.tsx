"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Tarjeta de resumen: ícono en un cuadro, etiqueta y un número que cuenta hacia arriba la primera vez que carga. */
export function StatCard({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const [displayed, setDisplayed] = useState(0);
  const counted = useRef(false);

  useEffect(() => {
    if (value === 0) return;
    // Solo la primera vez que llega un valor real; después (filtrar, recargar) se muestra directo.
    if (counted.current || reduceMotion) {
      counted.current = true;
      setDisplayed(value);
      return;
    }
    counted.current = true;
    const controls = animate(0, value, {
      duration: 0.3,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (latest) => setDisplayed(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, reduceMotion]);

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
        <p className="text-[24px] font-bold leading-8 tabular-nums text-fg">
          {(value === 0 ? 0 : displayed).toLocaleString("es-SV")}
        </p>
      </div>
    </div>
  );
}
