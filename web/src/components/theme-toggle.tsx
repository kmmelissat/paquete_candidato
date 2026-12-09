"use client";

import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "@/components/icons";

const STORAGE_KEY = "theme";
type Theme = "light" | "dark";

const listeners = new Set<() => void>();

/** Tema vigente: el elegido a mano (guardado) o, si no hay, la preferencia del sistema. */
function readTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  const media = matchMedia("(prefers-color-scheme: dark)");
  listeners.add(onChange);
  media.addEventListener("change", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    media.removeEventListener("change", onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Tema vigente y la acción para alternarlo. Sigue al sistema hasta que la persona elige; luego recuerda su elección. */
function useTheme() {
  // En el servidor no se conoce el tema: se asume claro y el cliente corrige al hidratar.
  const theme = useSyncExternalStore(subscribe, readTheme, (): Theme => "light");
  const dark = theme === "dark";

  function toggle() {
    const next: Theme = dark ? "light" : "dark";
    localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.dataset.theme = next;
    listeners.forEach((notify) => notify());
  }

  return { dark, toggle };
}

/** Interruptor con pastilla (sol y luna), para fondos claros como el login. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { dark, toggle } = useTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Modo oscuro"
      title={dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      onClick={toggle}
      className={`relative h-8 w-[58px] shrink-0 rounded-full border border-line bg-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${className}`}
    >
      <SunIcon className="absolute left-2 top-1/2 size-4 -translate-y-1/2 text-fg-muted" />
      <MoonIcon className="absolute right-2 top-1/2 size-4 -translate-y-1/2 text-fg-muted" />
      <span
        className={`absolute left-0.5 top-0.5 flex size-6 items-center justify-center rounded-full bg-brand text-on-brand transition-transform duration-200 ease-out ${dark ? "translate-x-[26px]" : "translate-x-0"}`}
      >
        {dark ? <MoonIcon className="size-3.5" /> : <SunIcon className="size-3.5" />}
      </span>
    </button>
  );
}

/** Fila "Modo oscuro" con interruptor, para el menú lateral (siempre sobre el marco navy). */
export function ThemeRow() {
  const { dark, toggle } = useTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      onClick={toggle}
      className="flex h-10 w-full items-center gap-3 rounded-[10px] px-3 text-left text-[14px] font-medium text-[#D5E1EF] transition-colors duration-150 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
    >
      <span className="text-[#A9BDD6]">{dark ? <MoonIcon /> : <SunIcon />}</span>
      <span className="flex-1">Modo oscuro</span>
      <span
        aria-hidden="true"
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-150 ${dark ? "bg-[#8FA9C9]" : "bg-white/20"}`}
      >
        <span
          className={`absolute left-0.5 top-0.5 size-4 rounded-full bg-white transition-transform duration-200 ease-out ${dark ? "translate-x-4" : "translate-x-0"}`}
        />
      </span>
    </button>
  );
}
