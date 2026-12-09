import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import type { Product } from "@/lib/types";
import { RowMenu } from "./row-menu";

/** "26 nov 2025" en es-SV. Las fechas de la API vienen en UTC y así se muestran. */
export function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("es-SV", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/** Páginas a mostrar: la primera, la última y las cercanas a la actual, con "…" en los huecos. */
function pageWindow(current: number, total: number): (number | "…")[] {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1]! > 1) result.push("…");
    result.push(p);
  });
  return result;
}

type ProductsTableProps = {
  products: Product[];
  loading: boolean;
  /** Mensaje cuando no hay filas (catálogo vacío o filtros sin resultados). */
  emptyMessage: string;
  canEdit: boolean;
  onView: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

const th = "px-5 py-3 text-left text-[12px] font-semibold text-fg-muted";
const td = "px-5 py-4 text-[14px]";
const pageButton =
  "flex size-8 items-center justify-center rounded-[8px] text-[13px] font-medium transition-colors duration-150 disabled:opacity-40";

export function ProductsTable({
  products,
  loading,
  emptyMessage,
  canEdit,
  onView,
  onEdit,
  onDelete,
  page,
  pageCount,
  onPageChange,
}: ProductsTableProps) {
  return (
    <div className="overflow-hidden rounded-[16px] border border-line bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <caption className="sr-only">Listado de productos del catálogo. Fechas en UTC.</caption>
          <thead className="bg-page">
            <tr>
              <th scope="col" className={th}>Producto</th>
              <th scope="col" className={th}>UPC</th>
              <th scope="col" className={th}>Categoría</th>
              <th scope="col" className={th}>Alta</th>
              <th scope="col" className={th}>Modificado</th>
              <th scope="col" className={`${th} w-14`}>
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr className="border-t border-subtle">
                <td colSpan={6} className="px-5 py-10 text-center text-[14px] text-fg-muted">
                  Cargando productos…
                </td>
              </tr>
            )}
            {!loading && products.length === 0 && (
              <tr className="border-t border-subtle">
                <td colSpan={6} className="px-5 py-10 text-center text-[14px] text-fg-muted">
                  {emptyMessage}
                </td>
              </tr>
            )}
            {!loading &&
              products.map((p) => (
                <tr key={p.id} className="border-t border-subtle transition-colors duration-150 hover:bg-page">
                  <td className={`${td} font-semibold text-fg`}>{p.upcDescription || "—"}</td>
                  <td className={`${td} font-medium tabular-nums text-fg/85`}>{p.upcCode}</td>
                  <td className={td}>
                    <span className="rounded-full bg-brand-subtle px-2.5 py-1 text-[12px] font-semibold text-brand-on-subtle">
                      {p.categoryCode}
                    </span>
                    <span className="ml-2 text-fg-muted">{p.subCategoryCode}</span>
                  </td>
                  <td className={`${td} whitespace-nowrap text-fg-muted`}>{formatDate(p.dateAdded)}</td>
                  <td className={`${td} whitespace-nowrap text-fg-muted`}>{formatDate(p.updatedDate)}</td>
                  <td className="px-3 py-3 text-right">
                    <RowMenu
                      label={p.upcDescription || p.upcCode}
                      canEdit={canEdit}
                      onView={() => onView(p)}
                      onEdit={() => onEdit(p)}
                      onDelete={() => onDelete(p)}
                    />
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-subtle px-5 py-3">
        <p className="text-[13px] text-fg-muted">
          Página {Math.min(page, pageCount)} de {pageCount}
        </p>
        <nav aria-label="Paginación" className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label="Página anterior"
            className={`${pageButton} text-fg-muted hover:bg-subtle`}
          >
            <ChevronLeftIcon className="size-4" />
          </button>
          {pageWindow(page, pageCount).map((p, i) =>
            p === "…" ? (
              <span key={`gap-${i}`} aria-hidden="true" className="flex size-8 items-center justify-center text-fg-muted">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                aria-label={`Página ${p}`}
                aria-current={p === page ? "page" : undefined}
                className={`${pageButton} ${p === page ? "bg-brand text-on-brand" : "text-fg hover:bg-subtle"}`}
              >
                {p}
              </button>
            ),
          )}
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= pageCount}
            aria-label="Página siguiente"
            className={`${pageButton} text-fg-muted hover:bg-subtle`}
          >
            <ChevronRightIcon className="size-4" />
          </button>
        </nav>
      </div>
    </div>
  );
}
