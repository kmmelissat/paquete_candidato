"use client";

import { useEffect, useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "@/components/icons";
import { readTheme, subscribeTheme, toggleTheme, watchTheme, type Theme } from "@/lib/theme";

function useDark() {
  // En el servidor no se conoce el tema: se asume claro y el cliente corrige al hidratar.
  return useSyncExternalStore(subscribeTheme, readTheme, (): Theme => "light") === "dark";
}

function buttonProps(dark: boolean) {
  const label = dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
  return {
    type: "button" as const,
    "aria-label": label,
    "aria-pressed": dark,
    "aria-keyshortcuts": "D",
    "data-theme-toggle": true,
    title: `${label} (D)`,
  };
}

function ThemeIcons({ className }: { className: string }) {
  return (
    <span aria-hidden="true" className={`relative block shrink-0 ${className}`}>
      <SunIcon className={`theme-icon theme-icon-sun ${className}`} />
      <MoonIcon className={`theme-icon theme-icon-moon ${className}`} />
    </span>
  );
}

/** Botón de ícono, para fondos de la página (login). */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const dark = useDark();
  return (
    <button
      {...buttonProps(dark)}
      onClick={(e) => toggleTheme(e.currentTarget)}
      className={`theme-button flex size-11 shrink-0 items-center justify-center rounded-[12px] border border-line bg-surface text-fg hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${className}`}
    >
      <ThemeIcons className="size-5" />
    </button>
  );
}

/** Fila "Modo oscuro" del menú lateral. */
export function ThemeRow() {
  const dark = useDark();
  return (
    <button
      {...buttonProps(dark)}
      // El círculo nace en el ícono, no en el centro de la fila.
      onClick={(e) => toggleTheme(e.currentTarget.firstElementChild)}
      className="theme-button flex h-11 w-full items-center gap-3 rounded-[10px] px-3 text-left text-[14px] font-medium text-nav hover:bg-nav-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-nav-strong"
    >
      <ThemeIcons className="size-5" />
      <span className="flex-1">Modo oscuro</span>
      <kbd aria-hidden="true" className="rounded-md border border-nav-border px-1.5 text-[11px] text-nav-muted">
        D
      </kbd>
    </button>
  );
}

/** Montado una vez en el layout: atajo D y seguimiento del tema del sistema. */
export function ThemeController() {
  useEffect(() => {
    const stop = watchTheme();
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "d" || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const target = e.target as HTMLElement;
      // En campos y listas la letra es texto o búsqueda.
      if (target.isContentEditable || target.closest("input, textarea, select, [role=combobox], [role=listbox], [role=menu]")) return;
      const visible = [...document.querySelectorAll("[data-theme-toggle]")].find((el) => el.checkVisibility({ visibilityProperty: true }));
      toggleTheme(visible?.firstElementChild ?? visible);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      stop();
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return null;
}
