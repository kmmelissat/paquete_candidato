"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Sidebar } from "@/components/sidebar";
import { TopBar } from "@/components/top-bar";

type AppShellProps = {
  /** Ruta de la sección activa, para resaltarla en el menú. */
  activeHref: string;
  /** Nombre de la sección, para el breadcrumb. */
  section: string;
  /** Usuario con sesión, para la tarjeta del menú. */
  user: { username: string; role: string } | null;
  onSignOut: () => void;
  search: string;
  onSearchChange: (value: string) => void;
  searchLabel?: string;
  children: ReactNode;
};

/**
 * Marco de la aplicación: un fondo navy que "abraza" todo. El menú vive directamente sobre él y el
 * contenido es un panel flotante. Pantalla completa: solo hace scroll el contenido dentro del panel.
 */
export function AppShell({ activeHref, section, user, onSignOut, search, onSearchChange, searchLabel, children }: AppShellProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="flex h-dvh overflow-hidden bg-[#1E3A5F]">
      {/* Fondo oscuro del menú en móvil */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-30 bg-black/40 transition-opacity duration-150 lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />

      <aside
        aria-label="Menú principal"
        className={`fixed inset-y-0 left-0 z-40 w-[248px] shrink-0 bg-[#1E3A5F] transition-[transform,visibility] duration-200 ease-out lg:visible lg:static lg:translate-x-0 ${open ? "visible translate-x-0" : "invisible -translate-x-full"}`}
      >
        <Sidebar
          activeHref={activeHref}
          user={user}
          onSignOut={onSignOut}
          onClose={() => setOpen(false)}
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-page lg:my-3 lg:mr-3 lg:rounded-[20px]">
        <TopBar section={section} onOpenMenu={() => setOpen(true)} search={search} onSearchChange={onSearchChange} searchLabel={searchLabel} />
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
