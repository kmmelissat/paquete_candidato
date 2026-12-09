"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";
import type { ReactNode } from "react";
import { buttonStyles } from "@/components/button-styles";
import { dialogContent, dialogOverlay, dialogOverlayNested } from "@/components/dialog-styles";
import { LoadingButton, type ButtonStatus } from "@/components/loading-button";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  /** Texto del botón que no hace nada y vuelve atrás. */
  cancelLabel?: string;
  /** Color del botón de confirmar: rojo para acciones destructivas. */
  tone?: "danger" | "primary";
  /** Se abre encima de otro diálogo (no vuelve a desenfocar el fondo). */
  nested?: boolean;
  status: ButtonStatus;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Confirmación de una acción destructiva (Radix AlertDialog: el foco inicial va a "Cancelar" y no se cierra
 * al hacer clic fuera). El botón de confirmar no cierra solo: el diálogo se cierra cuando termina la acción.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancelar",
  tone = "danger",
  nested = false,
  status,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => !next && status === "idle" && onCancel()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={nested ? dialogOverlayNested : dialogOverlay} />
        <AlertDialog.Content className={`${dialogContent} max-w-[440px]`}>
          <AlertDialog.Title className="text-h2 text-fg">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-[14px] text-fg-muted">{description}</AlertDialog.Description>
          <div className="mt-6 flex justify-end gap-3">
            <AlertDialog.Cancel className={buttonStyles.secondary} disabled={status !== "idle"}>
              {cancelLabel}
            </AlertDialog.Cancel>
            <LoadingButton type="button" status={status} onClick={onConfirm} className={tone === "danger" ? buttonStyles.danger : buttonStyles.primary}>
              {confirmLabel}
            </LoadingButton>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
