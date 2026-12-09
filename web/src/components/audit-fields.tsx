import { formatDateTime } from "@/lib/format";

type AuditFieldsProps = {
  dateAdded: string;
  addedBy: string;
  updatedDate: string;
  modifiedBy: string;
};

/** Valores de solo lectura. Las fechas salen en es-SV y el valor UTC original queda en el tooltip nativo (title). */
export function AuditFields({ dateAdded, addedBy, updatedDate, modifiedBy }: AuditFieldsProps) {
  const rows: [label: string, value: string, title?: string][] = [
    ["Fecha de alta", formatDateTime(dateAdded), dateAdded],
    ["Agregado por", addedBy || "—"],
    ["Última modificación", formatDateTime(updatedDate), updatedDate],
    ["Modificado por", modifiedBy || "—"],
  ];
  return (
    <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
      {rows.map(([label, value, title]) => (
        <div key={label} className="space-y-0.5">
          <dt className="text-caption text-fg-muted">{label}</dt>
          <dd className="text-[14px] font-medium tabular-nums text-fg" title={title}>
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
