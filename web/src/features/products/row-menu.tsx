"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import type { ReactNode } from "react";
import { DotsIcon, EyeIcon, PencilIcon, TrashIcon } from "@/components/icons";

type RowMenuProps = {
  /** Texto para el lector de pantalla: sobre qué producto actúa el menú. */
  label: string;
  canEdit: boolean;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

/**
 * Menú de tres puntos de cada fila (Radix DropdownMenu): teclado completo, foco devuelto al botón y posicionado
 * fuera de la tarjeta de la tabla (portal), así que el desbordamiento oculto no lo recorta.
 */
export function RowMenu({ label, canEdit, onView, onEdit, onDelete }: RowMenuProps) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={`Acciones de ${label}`}
        className="ui-row-actions flex size-8 items-center justify-center rounded-[8px] text-fg-muted transition-colors duration-150 hover:bg-page hover:text-fg active:scale-95 data-[state=open]:bg-page data-[state=open]:text-fg"
      >
        <DotsIcon />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          // Al elegir una acción se abre un diálogo: el foco lo gestiona el diálogo, no el botón de la fila.
          onCloseAutoFocus={(e) => e.preventDefault()}
          className="ui-popover z-[60] w-44 rounded-[12px] border border-line bg-surface p-1 shadow-[0_8px_24px_rgba(14,27,46,0.10)]"
        >
          <Item icon={<EyeIcon className="size-4" />} onSelect={onView}>
            Ver
          </Item>
          {canEdit && (
            <>
              <Item icon={<PencilIcon className="size-4" />} onSelect={onEdit}>
                Editar
              </Item>
              <DropdownMenu.Separator className="my-1 h-px bg-line" />
              <Item icon={<TrashIcon className="size-4" />} danger onSelect={onDelete}>
                Eliminar
              </Item>
            </>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function Item({
  icon,
  danger = false,
  onSelect,
  children,
}: {
  icon: ReactNode;
  danger?: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <DropdownMenu.Item
      // El diálogo se abre al siguiente ciclo, cuando el menú ya terminó de cerrarse.
      onSelect={() => setTimeout(onSelect, 0)}
      className={`flex h-9 cursor-pointer select-none items-center gap-2.5 rounded-[8px] px-3 text-[14px] font-medium outline-none data-[highlighted]:bg-brand-subtle ${danger ? "text-danger" : "text-fg"}`}
    >
      {icon}
      {children}
    </DropdownMenu.Item>
  );
}
