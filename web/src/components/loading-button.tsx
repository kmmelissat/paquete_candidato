import type { ButtonHTMLAttributes, ReactNode } from "react";
import { CheckIcon } from "@/components/icons";
import { Spinner } from "@/components/spinner";

export type ButtonStatus = "idle" | "loading" | "done";

interface LoadingButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  status: ButtonStatus;
  children: ReactNode;
}

/**
 * Botón con estado de carga que NO cambia de ancho: el texto sigue ocupando su lugar (invisible) mientras el
 * spinner o el check se superponen y se funden con la opacidad. Mientras carga queda desactivado.
 */
export function LoadingButton({ status, children, className = "", disabled, ...props }: LoadingButtonProps) {
  const busy = status !== "idle";
  return (
    <button
      {...props}
      disabled={disabled || busy}
      aria-busy={status === "loading"}
      data-busy={busy}
      className={`relative ${className}`}
    >
      <span
        className={`inline-flex items-center justify-center gap-2 transition-opacity duration-150 ease-out ${busy ? "opacity-0" : "opacity-100"}`}
      >
        {children}
      </span>
      <span
        aria-hidden="true"
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-150 ease-out ${status === "loading" ? "opacity-100" : "opacity-0"}`}
      >
        <Spinner />
      </span>
      <span
        aria-hidden="true"
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 ease-out ${status === "done" ? "opacity-100" : "opacity-0"}`}
      >
        <CheckIcon className="size-5" />
      </span>
      <span role="status" className="sr-only">
        {status === "loading" ? "Procesando…" : status === "done" ? "Listo" : ""}
      </span>
    </button>
  );
}
