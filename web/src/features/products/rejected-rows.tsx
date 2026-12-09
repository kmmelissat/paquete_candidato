import { buttonStyles } from "@/components/button-styles";
import type { RejectedRow } from "@/lib/types";

type RejectedRowsProps = {
  rows: RejectedRow[];
  canEdit: boolean;
  onFix: (row: RejectedRow) => void;
  onDiscard: (row: RejectedRow) => void;
};

/** Filas del CSV que no entraron al catálogo, con el motivo y las acciones para resolverlas. */
export function RejectedRows({ rows, canEdit, onFix, onDiscard }: RejectedRowsProps) {
  return (
    <ul className="max-h-[60vh] space-y-3 overflow-y-auto">
      {rows.map((row) => (
        <li key={row.line} className="space-y-2 rounded-[12px] border border-line p-3">
          <p className="text-[14px] font-semibold text-fg">
            Línea {row.line} · {row.data.upcDescription || "Sin descripción"}
          </p>
          <p className="text-[13px] text-danger">{row.reason}</p>
          <p className="break-all font-mono text-caption text-fg-muted">{row.rawLine}</p>
          {canEdit && (
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => onDiscard(row)} className={buttonStyles.secondary}>
                Descartar
              </button>
              <button type="button" onClick={() => onFix(row)} className={buttonStyles.primary}>
                Corregir
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
