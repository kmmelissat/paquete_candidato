export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";
/** Color de la barra del navegador: el del marco de cada tema. */
export const THEME_COLORS: Record<Theme, string> = { light: "#1E3A5F", dark: "#0B1626" };

const DARK_QUERY = "(prefers-color-scheme: dark)";
const FADE_MS = 200;
const listeners = new Set<() => void>();

/** Va en <head>: pone el tema antes del primer pintado para que no haya parpadeo. */
export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){}
if(t!=="light"&&t!=="dark")t=matchMedia("${DARK_QUERY}").matches?"dark":"light";
document.documentElement.dataset.theme=t;
var m=document.createElement("meta");m.name="theme-color";m.content=t==="dark"?"${THEME_COLORS.dark}":"${THEME_COLORS.light}";document.head.appendChild(m)})()`;

/** Tema vigente: el elegido a mano (guardado) o, si no hay, la preferencia del sistema. */
export function readTheme(): Theme {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
  listeners.forEach((notify) => notify());
}

export function subscribeTheme(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

/** Sigue al sistema (si no hay elección guardada) y a los cambios hechos en otra pestaña. */
export function watchTheme() {
  const media = matchMedia(DARK_QUERY);
  const sync = () => applyTheme(readTheme());
  sync();
  media.addEventListener("change", sync);
  window.addEventListener("storage", sync);
  return () => {
    media.removeEventListener("change", sync);
    window.removeEventListener("storage", sync);
  };
}

/** Alterna y recuerda el tema. `origin` es el botón desde el que crece el círculo. */
export function toggleTheme(origin?: Element | null) {
  const root = document.documentElement;
  const next: Theme = readTheme() === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_STORAGE_KEY, next);

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return applyTheme(next);

  if (!document.startViewTransition) {
    root.classList.add("theme-fade");
    void root.offsetWidth; // aplica la transición antes de cambiar los colores
    applyTheme(next);
    setTimeout(() => root.classList.remove("theme-fade"), FADE_MS);
    return;
  }

  const box = origin?.getBoundingClientRect();
  const x = box ? box.left + box.width / 2 : innerWidth / 2;
  const y = box ? box.top + box.height / 2 : innerHeight / 2;
  root.style.setProperty("--reveal-x", `${x}px`);
  root.style.setProperty("--reveal-y", `${y}px`);
  root.style.setProperty("--reveal-r", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
  root.classList.add("theme-reveal");
  void document.startViewTransition(() => applyTheme(next)).finished.finally(() => root.classList.remove("theme-reveal"));
}
