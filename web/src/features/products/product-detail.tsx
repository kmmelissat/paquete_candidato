import { AuditFields } from "@/components/audit-fields";
import { buttonStyles } from "@/components/button-styles";
import { Collapsible } from "@/components/collapsible";
import type { Product } from "@/lib/types";

function Value({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <dt className="text-[13px] font-medium text-fg-muted">{label}</dt>
      <dd className="break-words text-[14px] font-medium text-fg">{children}</dd>
    </div>
  );
}

const badge = "rounded-full bg-brand-subtle px-2.5 py-1 text-[12px] font-semibold text-brand-on-subtle";

/** Vista de solo lectura: los mismos campos del formulario, mostrados como valores (sin inputs). */
export function ProductDetail({ product, onClose }: { product: Product; onClose: () => void }) {
  return (
    <>
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Value label="Código UPC">
            <span className="font-mono font-light tabular-nums">{product.upcCode}</span>
          </Value>
        </div>
        <div className="sm:col-span-2">
          <Value label="Descripción">{product.upcDescription || "—"}</Value>
        </div>
        <Value label="Categoría">
          <span className={badge}>{product.categoryCode}</span>
        </Value>
        <Value label="Subcategoría">
          <span className={badge}>{product.subCategoryCode}</span>
        </Value>
      </dl>

      <Collapsible title="Auditoría">
        <AuditFields
          dateAdded={product.dateAdded}
          addedBy={product.addedBy}
          updatedDate={product.updatedDate}
          modifiedBy={product.modifiedBy}
        />
      </Collapsible>

      <div className="flex justify-end pt-2">
        <button type="button" onClick={onClose} className={buttonStyles.secondary}>
          Cerrar
        </button>
      </div>
    </>
  );
}
