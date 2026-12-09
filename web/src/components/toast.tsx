"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { CheckIcon, CloseIcon } from "@/components/icons";

type Tone = "success" | "error";
interface ToastItem {
  id: number;
  message: string;
  tone: Tone;
  closing: boolean;
}

interface ToastApi {
  success: (message: string) => void;
  error: (message: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const VISIBLE_MS = 4000;
const EXIT_MS = 150;

/** Avisos mínimos abajo a la derecha. Los éxitos se anuncian con `status` y los errores con `alert`. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.map((t) => (t.id === id ? { ...t, closing: true } : t)));
    setTimeout(() => setToasts((current) => current.filter((t) => t.id !== id)), EXIT_MS);
  }, []);

  const push = useCallback(
    (tone: Tone, message: string) => {
      const id = nextId.current++;
      setToasts((current) => [...current, { id, message, tone, closing: false }]);
      setTimeout(() => dismiss(id), tone === "error" ? VISIBLE_MS + 2000 : VISIBLE_MS);
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({ success: (m) => push("success", m), error: (m) => push("error", m) }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[70] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.tone === "error" ? "alert" : "status"}
            data-state={t.closing ? "closed" : "open"}
            className={`ui-toast pointer-events-auto flex items-start gap-3 rounded-[12px] border bg-surface p-3.5 text-body text-fg shadow-[0_8px_24px_rgba(14,27,46,0.12)] ${t.tone === "error" ? "border-danger" : "border-line"}`}
          >
            <span
              aria-hidden="true"
              className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${t.tone === "error" ? "bg-danger text-on-danger" : "bg-success text-on-brand"}`}
            >
              {t.tone === "error" ? <CloseIcon className="size-3" /> : <CheckIcon className="size-3" />}
            </span>
            <p className="min-w-0 flex-1">{t.message}</p>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Cerrar aviso"
              className="-mr-1 -mt-1 flex size-7 shrink-0 items-center justify-center rounded-[8px] text-fg-muted hover:bg-subtle hover:text-fg"
            >
              <CloseIcon className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast debe usarse dentro de <ToastProvider>");
  return context;
}
