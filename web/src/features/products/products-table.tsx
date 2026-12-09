"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { formatDate } from "@/lib/format";
import type { Product } from "@/lib/types";
import { RowMenu } from "./row-menu";

export { formatDate };

export type SortKey = "upcDescription" | "upcCode" | "categoryCode" | "dateAdded" | "updatedDate";
export type SortState = { key: SortKey; dir: "asc" | "desc" };

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const PAGE_SIZE = 10;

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

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "upcDescription", label: "Producto" },
  { key: "upcCode", label: "UPC" },
  { key: "categoryCode", label: "Categoría / Subcategoría" },
  { key: "dateAdded", label: "Alta" },
  { key: "updatedDate", label: "Modificado" },
];

const ROW_HEIGHT = 57;
const HEADER_HEIGHT = 44;

/**
 * Esqueleto de la primera carga. Va superpuesto al cuerpo de la tabla (no son filas reales) y desaparece con un
 * fundido de 100 ms cuando llegan los datos, mientras el cuerpo real aparece debajo; así las filas no "entran".
 */
function SkeletonOverlay({ loading }: { loading: boolean }) {
  const [mounted, setMounted] = useState(loading);

  useEffect(() => {
    if (loading) return;
    const timer = setTimeout(() => setMounted(false), 100);
    return () => clearTimeout(timer);
  }, [loading]);

  if (!mounted) return null;
  return (
    <div
      aria-hidden="true"
      style={{ top: HEADER_HEIGHT }}
      className={`pointer-events-none absolute inset-x-0 bg-surface transition-opacity duration-100 ease-out ${loading ? "opacity-100" : "opacity-0"}`}
    >
      {Array.from({ length: PAGE_SIZE }, (_, i) => (
        <div
          key={i}
          style={{ height: ROW_HEIGHT, gridTemplateColumns: "31% 15% 19% 13% 13% 56px" }}
          className="grid items-center border-t border-subtle"
        >
          {[78, 70, 60, 70, 70].map((width, c) => (
            <div key={c} className="px-5">
              <span className="ui-skeleton block h-[26px] rounded-[8px]" style={{ width: `${width}%` }} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

type ProductsTableProps = {
  products: Product[];
  /** Primera carga: se muestra un esqueleto con la misma altura que las filas reales. */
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
  sort: SortState;
  onSortChange: (key: SortKey) => void;
  /** Fila recién creada o editada: se resalta un momento. */
  highlightId: number | null;
  /** Fila que se está eliminando: solo ella anima su salida y las de abajo suben; el resto de cambios es instantáneo. */
  exitingId: number | null;
};

const th = "px-5 py-3 text-left text-[12px] font-semibold text-fg-muted";
const td = "px-5 py-4 text-[14px]";
const pageButton =
  "flex size-8 items-center justify-center rounded-[8px] text-[13px] font-medium tabular-nums transition-colors duration-150 disabled:opacity-40";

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
  sort,
  onSortChange,
  highlightId,
  exitingId,
}: ProductsTableProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="overflow-hidden rounded-[16px] border border-line bg-surface">
      {/* Altura mínima de 10 filas: cambiar de página o filtrar no mueve la paginación. */}
      <div className="relative min-h-[614px] overflow-x-auto">
        <SkeletonOverlay loading={loading} />
        {/* Ancho de columnas fijo: durante la salida de una fila (popLayout) esta queda fuera del flujo y, sin esto,
            sus celdas se encogerían a su contenido por un instante. */}
        <table className="w-full min-w-[960px] table-fixed">
          <colgroup>
            <col style={{ width: "31%" }} />
            <col style={{ width: "15%" }} />
            <col style={{ width: "19%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "56px" }} />
          </colgroup>
          <caption className="sr-only">Listado de productos del catálogo. Fechas en UTC.</caption>
          <thead className="bg-page">
            <tr style={{ height: HEADER_HEIGHT }}>
              {COLUMNS.map((column) => {
                const active = sort.key === column.key;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                    className={th}
                  >
                    <button
                      type="button"
                      onClick={() => onSortChange(column.key)}
                      className={`-mx-1.5 inline-flex items-center gap-1 rounded-[6px] px-1.5 py-0.5 transition-colors duration-150 hover:text-fg ${active ? "text-fg" : ""}`}
                    >
                      {column.label}
                      <ChevronDownIcon
                        className={`size-3.5 transition-[transform,opacity] duration-200 ease-out ${active ? "opacity-100" : "opacity-0"} ${active && sort.dir === "asc" ? "rotate-180" : ""}`}
                      />
                    </button>
                  </th>
                );
              })}
              <th scope="col" className={`${th} w-14`}>
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          {/* Al llegar los datos, el cuerpo entero se funde una sola vez (150 ms); luego los cambios son instantáneos. */}
          <tbody key={loading ? "loading" : "ready"} className={loading ? "" : "ui-fade-in"}>
            {!loading && products.length === 0 && (
              <tr className="border-t border-subtle">
                <td colSpan={6} className="px-5 py-10 text-center text-[14px] text-fg-muted">
                  {emptyMessage}
                </td>
              </tr>
            )}

            <AnimatePresence initial={false} mode="popLayout">
              {!loading &&
                products.map((p) => (
                  <motion.tr
                    key={p.id}
                    // Ordenar, filtrar y paginar son instantáneos. `layout` solo se activa mientras se elimina una
                    // fila, para que las de abajo suban sin esperar a que termine la salida (popLayout).
                    layout={!reduceMotion && exitingId !== null ? "position" : false}
                    transition={{ layout: { duration: 0.16, ease: EASE_OUT } }}
                    exit={
                      exitingId === p.id
                        ? { opacity: 0, transition: { duration: reduceMotion ? 0 : 0.12, ease: EASE_OUT } }
                        : undefined
                    }
                    className={`border-t border-subtle transition-colors duration-100 hover:bg-page ${highlightId === p.id ? "ui-row-flash" : ""}`}
                  >
                    <td className={`${td} w-[31%] font-semibold text-fg`}>{p.upcDescription || "—"}</td>
                    <td className={`${td} w-[15%] font-medium tabular-nums text-fg/85`}>{p.upcCode}</td>
                    <td className={`${td} w-[19%]`}>
                      <span className="rounded-full bg-brand-subtle px-2.5 py-1 text-[12px] font-semibold text-brand-on-subtle">
                        {p.categoryCode}
                      </span>
                      <span className="ml-2 text-fg-muted">{p.subCategoryCode}</span>
                    </td>
                    <td className={`${td} w-[13%] whitespace-nowrap tabular-nums text-fg-muted`} title={p.dateAdded}>
                      {formatDate(p.dateAdded)}
                    </td>
                    <td className={`${td} w-[13%] whitespace-nowrap tabular-nums text-fg-muted`} title={p.updatedDate}>
                      {formatDate(p.updatedDate)}
                    </td>
                    <td className="w-14 px-3 py-3 text-right">
                      <RowMenu
                        label={p.upcDescription || p.upcCode}
                        canEdit={canEdit}
                        onView={() => onView(p)}
                        onEdit={() => onEdit(p)}
                        onDelete={() => onDelete(p)}
                      />
                    </td>
                  </motion.tr>
                ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-subtle px-5 py-3">
        <p className="text-[13px] tabular-nums text-fg-muted">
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
