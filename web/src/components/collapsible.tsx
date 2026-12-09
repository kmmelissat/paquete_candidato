"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDownIcon } from "@/components/icons";

/** Sección plegable, cerrada por defecto salvo `defaultOpen`. El chevron gira 180° en 200 ms y el contenido se despliega con un fundido. */
export function Collapsible({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <section className="rounded-[12px] border border-line">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex h-11 w-full items-center justify-between rounded-[12px] px-3 text-[13px] font-medium text-fg/85 hover:bg-page"
      >
        {title}
        <ChevronDownIcon
          className={`size-4 text-fg-muted transition-transform duration-200 ease-out ${open ? "rotate-180" : ""}`}
        />
      </button>
      {/* El panel se oculta con `inert` para que sus campos no reciban foco mientras está cerrado. */}
      <div
        id={panelId}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="p-3 pt-1">{children}</div>
        </div>
      </div>
    </section>
  );
}
