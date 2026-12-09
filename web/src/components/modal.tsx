"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import { dialogContent, dialogOverlay } from "@/components/dialog-styles";
import { CloseIcon } from "@/components/icons";

interface ModalProps {
  open: boolean;
  title: string;
  /** Subtítulo gris de una línea bajo el título. */
  description: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Diálogo accesible (Radix): foco atrapado, Esc y clic fuera para cerrar, y devolución del foco al disparador.
 * Entra y sale con animación CSS (`ui-overlay` y `ui-dialog` en globals.css).
 */
export function Modal({ open, title, description, onClose, children }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className={dialogOverlay} />
        <Dialog.Content
          className={`${dialogContent} max-w-[560px]`}
        >
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <Dialog.Title className="text-h2 text-fg">{title}</Dialog.Title>
              <Dialog.Description className="text-[14px] text-fg-muted">{description}</Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Cerrar"
              className="-mr-2 -mt-1 flex size-9 shrink-0 items-center justify-center rounded-[10px] text-fg-muted hover:bg-subtle hover:text-fg"
            >
              <CloseIcon />
            </Dialog.Close>
          </div>
          <div className="space-y-5">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
