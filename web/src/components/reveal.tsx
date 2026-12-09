import type { ReactNode } from "react";

/**
 * Aparición suave para mensajes que se montan de golpe (errores, avisos): el alto crece de 0 a su
 * tamaño (sin saltos en el layout), con fundido y un desplazamiento de 4 px, en 200 ms con ease-out.
 * Usa transiciones con `@starting-style` (no keyframes). Con movimiento reducido solo hay fundido.
 */
export function Reveal({ children }: { children: ReactNode }) {
  return (
    <div
      className="grid grid-rows-[1fr] translate-y-0 opacity-100 transition-[grid-template-rows,opacity,transform] duration-200 ease-out starting:grid-rows-[0fr] starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-opacity motion-reduce:starting:grid-rows-[1fr] motion-reduce:starting:translate-y-0"
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
