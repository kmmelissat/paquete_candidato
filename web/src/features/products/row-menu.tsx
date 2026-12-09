"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { DotsIcon, EyeIcon, PencilIcon, TrashIcon } from "@/components/icons";

type RowMenuProps = {
  /** Texto para el lector de pantalla: sobre qué producto actúa el menú. */
  label: string;
  canEdit: boolean;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

const MENU_WIDTH = 176;
const ITEM_HEIGHT = 36;

/**
 * Menú de tres puntos de cada fila. Se posiciona con `fixed` para que no lo recorte la tarjeta de la tabla
 * (que tiene overflow oculto) y se cierra al hacer clic fuera, con Escape o al desplazar la página.
 */
export function RowMenu({ label, canEdit, onView, onEdit, onDelete }: RowMenuProps) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const open = pos !== null;

  useEffect(() => {
    if (!open) return;
    const close = () => setPos(null);
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !buttonRef.current?.contains(target)) close();
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        buttonRef.current?.focus();
      }
    };
    menuRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open]);

  function toggle() {
    if (open) return setPos(null);
    const rect = buttonRef.current!.getBoundingClientRect();
    const menuHeight = (canEdit ? 3 : 1) * ITEM_HEIGHT + 8;
    const below = rect.bottom + 4;
    const top = below + menuHeight > window.innerHeight - 8 ? rect.top - menuHeight - 4 : below;
    setPos({ top, left: Math.max(8, rect.right - MENU_WIDTH) });
  }

  function choose(action: () => void) {
    setPos(null);
    action();
  }

  function onMenuKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = Array.from(menuRef.current!.querySelectorAll<HTMLButtonElement>("button"));
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = e.key === "ArrowDown" ? (index + 1) % items.length : (index - 1 + items.length) % items.length;
    items[next]?.focus();
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-label={`Acciones de ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`flex size-8 items-center justify-center rounded-[8px] text-fg-muted transition-colors duration-150 hover:bg-subtle hover:text-fg ${open ? "bg-subtle text-fg" : ""}`}
      >
        <DotsIcon />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          onKeyDown={onMenuKey}
          style={{ top: pos.top, left: pos.left, width: MENU_WIDTH }}
          className="fixed z-50 rounded-[12px] border border-line bg-surface p-1"
        >
          <MenuItem icon={<EyeIcon className="size-4" />} onClick={() => choose(onView)}>
            Ver
          </MenuItem>
          {canEdit && (
            <>
              <MenuItem icon={<PencilIcon className="size-4" />} onClick={() => choose(onEdit)}>
                Editar
              </MenuItem>
              <MenuItem icon={<TrashIcon className="size-4" />} danger onClick={() => choose(onDelete)}>
                Eliminar
              </MenuItem>
            </>
          )}
        </div>
      )}
    </>
  );
}

function MenuItem({
  icon,
  danger = false,
  onClick,
  children,
}: {
  icon: ReactNode;
  danger?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`flex h-9 w-full items-center gap-2.5 rounded-[8px] px-3 text-left text-[14px] font-medium transition-colors duration-150 hover:bg-subtle focus-visible:bg-subtle focus-visible:outline-none ${danger ? "text-danger" : "text-fg"}`}
    >
      {icon}
      {children}
    </button>
  );
}
