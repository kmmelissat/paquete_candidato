"use client";

import { useEffect, useRef } from "react";
import { BellIcon, MenuIcon, SearchIcon } from "@/components/icons";

type TopBarProps = {
  /** Nombre de la sección, para el breadcrumb. */
  section: string;
  onOpenMenu: () => void;
  search: string;
  onSearchChange: (value: string) => void;
  searchLabel?: string;
};

/** Barra superior del panel: menú (móvil), breadcrumb, buscador y notificaciones. */
export function TopBar({ section, onOpenMenu, search, onSearchChange, searchLabel = "Buscar productos o UPC" }: TopBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // ⌘K / Ctrl+K enfoca el buscador.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="flex h-[68px] shrink-0 items-center gap-3 border-b border-line bg-surface px-4 lg:px-10">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Abrir menú"
        className="flex size-10 shrink-0 items-center justify-center rounded-[10px] text-fg-muted hover:bg-subtle hover:text-fg lg:hidden"
      >
        <MenuIcon />
      </button>

      <nav aria-label="Ruta" className="hidden text-[14px] sm:block">
        <span className="text-fg-muted">Catálogo</span>
        <span className="px-2 text-fg-muted" aria-hidden="true">
          /
        </span>
        <span className="font-semibold text-fg">{section}</span>
      </nav>

      <div className="relative ml-auto w-full max-w-[340px]">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-fg-muted" />
        <input
          ref={inputRef}
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={`${searchLabel}…`}
          aria-label={searchLabel}
          className="h-10 w-full rounded-[12px] bg-page pl-10 pr-14 text-[14px] text-fg transition-shadow duration-150 placeholder:text-fg-muted focus:outline-none focus:ring-2 focus:ring-brand [&::-webkit-search-cancel-button]:hidden"
        />
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-line bg-surface px-1.5 py-0.5 text-[11px] font-medium text-fg-muted sm:block"
        >
          ⌘K
        </kbd>
      </div>

      <button
        type="button"
        aria-label="Notificaciones"
        title="Próximamente"
        className="relative flex size-10 shrink-0 items-center justify-center rounded-[10px] text-fg-muted hover:bg-subtle hover:text-fg"
      >
        <BellIcon />
        <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-accent" aria-hidden="true" />
      </button>
    </header>
  );
}
