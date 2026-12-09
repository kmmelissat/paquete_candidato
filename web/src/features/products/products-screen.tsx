"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { buttonStyles } from "@/components/button-styles";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PlusIcon, UploadIcon } from "@/components/icons";
import { LoadingButton } from "@/components/loading-button";
import { Modal } from "@/components/modal";
import { Reveal } from "@/components/reveal";
import { ToastProvider, useToast } from "@/components/toast";
import { api, ApiError } from "@/lib/api";
import { loadCategoryTree, type CategoryNode } from "@/lib/category-tree";
import { useDebounced } from "@/lib/use-debounced";
import { useRequireSession } from "@/lib/use-require-session";
import type { Product, ProductPage, RejectedRow } from "@/lib/types";
import { FilterChip } from "./filter-chip";
import { ProductDetail } from "./product-detail";
import { ProductForm } from "./product-form";
import { RejectedRows } from "./rejected-rows";
import { PAGE_SIZE, ProductsTable, type SortKey, type SortState } from "./products-table";

type Dialog =
  | { type: "detail"; product: Product }
  | { type: "form"; product?: Product; row?: RejectedRow }
  | { type: "rejected" }
  | { type: "discard"; row: RejectedRow }
  | { type: "delete"; product: Product }
  | null;

/** Orden inicial: los más recientes primero, así un producto recién creado aparece arriba. */
const DEFAULT_SORT: SortState = { key: "dateAdded", dir: "desc" };

const DATE_OPTIONS = [
  { value: "7", label: "Últimos 7 días" },
  { value: "30", label: "Últimos 30 días" },
  { value: "90", label: "Últimos 90 días" },
  { value: "365", label: "Último año" },
];

export function ProductsScreen() {
  return (
    <ToastProvider>
      <ProductsContent />
    </ToastProvider>
  );
}

function ProductsContent() {
  const { session, ready, endSession: handleUnauthorized } = useRequireSession();
  const toast = useToast();
  const [result, setResult] = useState<ProductPage | null>(null);
  const [categoryTree, setCategoryTree] = useState<CategoryNode[]>([]);
  /** Descarta respuestas viejas si se cambia de filtro antes de que lleguen. */
  const latestRequest = useRef(0);
  const [rejected, setRejected] = useState<RejectedRow[]>([]);
  const [discarding, setDiscarding] = useState(false);
  const [loading, setLoading] = useState(true);
  /** Solo para cuando el listado no se puede cargar; el resto de errores salen como avisos. */
  const [loadError, setLoadError] = useState<string | null>(null);
  // El diálogo conserva su contenido tras cerrarse para poder animar la salida; `dialogOpen` manda la visibilidad.
  const [dialog, setDialog] = useState<Dialog>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  // Estado del formulario abierto: sirve para pedir confirmación al cerrar con cambios sin guardar.
  const [formState, setFormState] = useState({ dirty: false, busy: false });
  const [discardOpen, setDiscardOpen] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState<"idle" | "loading" | "done">("idle");
  const [importing, setImporting] = useState(false);
  const [highlightId, setHighlightId] = useState<number | null>(null);
  const [exitingId, setExitingId] = useState<number | null>(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [dateRange, setDateRange] = useState("");
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT);
  const [page, setPage] = useState(1);

  function openDialog(next: NonNullable<Dialog>) {
    setDialog(next);
    setFormState({ dirty: false, busy: false });
    setDialogOpen(true);
  }
  const closeDialog = () => setDialogOpen(false);

  /** Cierre iniciado por la persona (Esc, clic fuera, X o Cancelar) en el formulario. */
  function requestCloseForm() {
    if (formState.busy) return;
    if (formState.dirty) setDiscardOpen(true);
    else closeDialog();
  }

  const token = session?.token;
  const debouncedSearch = useDebounced(search.trim());
  const isAdmin = session?.role === "admin";

  // La API resuelve búsqueda, filtros, orden y paginación.
  const load = useCallback(async () => {
    if (!token) return;
    const request = ++latestRequest.current;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await api.searchProducts(token, {
        search: debouncedSearch,
        categoryCode: category,
        subCategoryCode: subCategory,
        addedWithinDays: dateRange,
        sort: sort.key,
        dir: sort.dir,
        page,
        pageSize: PAGE_SIZE,
      });
      if (request !== latestRequest.current) return;
      // La página quedó vacía (por ejemplo al eliminar su único producto): se va a la última.
      if (data.items.length === 0 && data.total > 0) return setPage(Math.ceil(data.total / PAGE_SIZE));
      setResult(data);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return handleUnauthorized();
      if (request === latestRequest.current) setLoadError(e instanceof Error ? e.message : "No se pudo cargar el listado.");
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }, [token, debouncedSearch, category, subCategory, dateRange, sort, page, handleUnauthorized]);

  // Las filas con error solo cambian al entrar, al cargar el CSV o al resolver una: no en cada búsqueda.
  const loadRejected = useCallback(async () => {
    if (!token) return;
    try {
      setRejected(await api.listRejectedRows(token));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return handleUnauthorized();
      setLoadError(e instanceof Error ? e.message : "No se pudieron cargar las filas con error.");
    }
  }, [token, handleUnauthorized]);

  const loadTree = useCallback(async () => {
    if (!token) return;
    try {
      setCategoryTree(await loadCategoryTree(token));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) handleUnauthorized();
    }
  }, [token, handleUnauthorized]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadTree();
    void loadRejected();
  }, [loadTree, loadRejected]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function confirmDelete(product: Product) {
    if (!token) return;
    setDeleteStatus("loading");
    try {
      await api.deleteProduct(token, product.id);
      // Check breve antes de cerrar la confirmación.
      setDeleteStatus("done");
      await new Promise((resolve) => setTimeout(resolve, 450));
      closeDialog();
      toast.success("Producto eliminado.");
      // La fila se marca para animar su salida y recién después sale de la lista; las demás suben.
      setExitingId(product.id);
      await new Promise((resolve) => setTimeout(resolve, 50));
      setResult((current) => current && { ...current, items: current.items.filter((p) => p.id !== product.id) });
      void load();
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return handleUnauthorized();
      closeDialog();
      toast.error(e instanceof Error ? e.message : "No se pudo eliminar el producto.");
    } finally {
      // Se restablece cuando el diálogo ya terminó de animar su salida, para que el check no parpadee.
      setTimeout(() => {
        setDeleteStatus("idle");
        setExitingId(null);
      }, 400);
    }
  }

  async function discardRow(row: RejectedRow) {
    if (!token) return;
    setDiscarding(true);
    try {
      await api.resolveRejectedRow(token, row.line, "discarded");
      toast.success(`Línea ${row.line} descartada.`);
      await loadRejected();
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return handleUnauthorized();
      toast.error(e instanceof Error ? e.message : "No se pudo descartar la fila.");
    } finally {
      setDiscarding(false);
      closeDialog();
    }
  }

  async function onSaved(message: string, saved: Product) {
    const fixedRow = dialog?.type === "form" ? dialog.row : undefined;
    const created = dialog?.type === "form" && !dialog.product;
    closeDialog();
    toast.success(message);
    if (created) {
      // Se limpia la vista para que el producto nuevo aparezca arriba de todo.
      setSearch("");
      setCategory("");
      setSubCategory("");
      setDateRange("");
      setSort(DEFAULT_SORT);
      setPage(1);
    }
    setHighlightId(saved.id);
    if (fixedRow && token) {
      // El producto ya se creó: se marca la fila del CSV como corregida.
      await api
        .resolveRejectedRow(token, fixedRow.line, "fixed")
        .catch(() => toast.error(`El producto se creó, pero la línea ${fixedRow.line} sigue pendiente.`));
      await loadRejected();
    }
    await load();
  }

  async function importCsv() {
    setImporting(true);
    try {
      const summary = await api.loadCsv();
      toast.success(`CSV cargado: ${summary.products.total} productos (${summary.products.inserted} nuevos).`);
      await Promise.all([load(), loadTree(), loadRejected()]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "No se pudo cargar el CSV.");
    } finally {
      setImporting(false);
    }
  }

  const categories = categoryTree.map((c) => c.code);
  const subCategories = categoryTree.filter((c) => !category || c.code === category).flatMap((c) => c.subCategories);
  const pageItems = result?.items ?? [];
  const total = result?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtering = Boolean(debouncedSearch || category || subCategory || dateRange);

  // Cada cambio de filtro vuelve a la primera página.
  function changeFilter(set: (value: string) => void) {
    return (value: string) => {
      set(value);
      setPage(1);
    };
  }

  function changeCategory(value: string) {
    setCategory(value);
    setSubCategory("");
    setPage(1);
  }

  function changeSort(key: SortKey) {
    setSort((current) =>
      current.key === key
        ? { key, dir: current.dir === "asc" ? "desc" : "asc" }
        : { key, dir: key === "dateAdded" || key === "updatedDate" ? "desc" : "asc" },
    );
    setPage(1);
  }

  if (!ready || !session) return <p className="p-8 text-sm text-fg-muted">Cargando…</p>;

  return (
    <AppShell
      activeHref="/products"
      section="Productos"
      user={{ username: session.username, role: session.role }}
      onSignOut={handleUnauthorized}
      search={search}
      onSearchChange={changeFilter(setSearch)}
    >
      <main className="mx-auto w-full max-w-[1200px] space-y-6 p-5 lg:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-h1 text-fg">Productos</h1>
            <p className="text-[14px] text-fg-muted">Administra el catálogo de productos y sus códigos UPC.</p>
          </div>
          {isAdmin && (
            <div className="flex flex-wrap gap-3">
              <LoadingButton
                type="button"
                status={importing ? "loading" : "idle"}
                onClick={importCsv}
                className={buttonStyles.secondary}
              >
                <UploadIcon className="size-[18px]" />
                Cargar CSV
              </LoadingButton>
              <button
                type="button"
                onClick={() => openDialog({ type: "form" })}
                className={buttonStyles.primary}
              >
                <PlusIcon className="size-[18px]" />
                Nuevo producto
              </button>
            </div>
          )}
        </div>

        {loadError && (
          <Reveal>
            <p role="alert" className="rounded-[12px] border border-line bg-surface px-4 py-3 text-[14px] text-danger">
              {loadError}
            </p>
          </Reveal>
        )}

        {rejected.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-accent bg-surface px-4 py-3">
            <p className="text-[14px] text-fg">
              {rejected.length === 1 ? "1 fila del CSV tiene errores" : `${rejected.length} filas del CSV tienen errores`} y no
              {rejected.length === 1 ? " está" : " están"} en el catálogo.
            </p>
            <button
              type="button"
              onClick={() => openDialog({ type: "rejected" })}
              className={buttonStyles.secondary}
            >
              Revisar
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <FilterChip
              label="Categoría"
              value={category}
              onChange={changeCategory}
              options={categories.map((c) => ({ value: c, label: c }))}
            />
            <FilterChip
              label="Subcategoría"
              value={subCategory}
              onChange={changeFilter(setSubCategory)}
              options={subCategories.map((c) => ({ value: c, label: c }))}
            />
            <FilterChip label="Fecha de alta" value={dateRange} onChange={changeFilter(setDateRange)} options={DATE_OPTIONS} />
          </div>
          <p className="text-[13px] tabular-nums text-fg-muted" aria-live="polite">
            Mostrando {pageItems.length} de {total}
          </p>
        </div>

        <ProductsTable
          products={pageItems}
          loading={loading && result === null}
          emptyMessage={
            filtering ? "Ningún producto coincide con la búsqueda o los filtros." : "No hay productos en el catálogo."
          }
          canEdit={isAdmin}
          onView={(product) => openDialog({ type: "detail", product })}
          onEdit={(product) => openDialog({ type: "form", product })}
          onDelete={(product) => openDialog({ type: "delete", product })}
          page={page}
          pageCount={pageCount}
          onPageChange={setPage}
          sort={sort}
          onSortChange={changeSort}
          highlightId={highlightId}
          exitingId={exitingId}
        />
      </main>

      <Modal
        open={dialogOpen && dialog?.type === "detail"}
        title="Detalle del producto"
        description="Consulta la información del producto."
        onClose={closeDialog}
      >
        {dialog?.type === "detail" && <ProductDetail product={dialog.product} onClose={closeDialog} />}
      </Modal>

      <Modal
        open={dialogOpen && dialog?.type === "form"}
        title={dialog?.type === "form" && dialog.product ? "Editar producto" : "Nuevo producto"}
        description={
          dialog?.type === "form" && dialog.product
            ? "Actualiza los datos del producto."
            : "Completa los datos del producto y su código UPC."
        }
        onClose={requestCloseForm}
      >
        {dialog?.type === "form" && token && (
          <ProductForm
            token={token}
            username={session.username}
            product={dialog.product}
            prefill={dialog.row?.data}
            onSaved={onSaved}
            onCancel={requestCloseForm}
            onUnauthorized={handleUnauthorized}
            onStateChange={setFormState}
          />
        )}
      </Modal>

      <Modal
        open={dialogOpen && dialog?.type === "rejected"}
        title="Filas con error"
        description="Corrígelas para agregarlas al catálogo o descártalas."
        onClose={closeDialog}
      >
        <RejectedRows
          rows={rejected}
          canEdit={isAdmin}
          onFix={(row) => openDialog({ type: "form", row })}
          onDiscard={(row) => openDialog({ type: "discard", row })}
        />
      </Modal>

      <ConfirmDialog
        open={dialogOpen && dialog?.type === "discard"}
        title="¿Descartar esta fila?"
        description={dialog?.type === "discard" ? `La línea ${dialog.row.line} del CSV no se agregará al catálogo.` : null}
        confirmLabel="Descartar"
        status={discarding ? "loading" : "idle"}
        onConfirm={() => dialog?.type === "discard" && discardRow(dialog.row)}
        onCancel={closeDialog}
      />

      <ConfirmDialog
        open={discardOpen}
        title="¿Descartar los cambios?"
        description="Tienes cambios sin guardar. Si cierras ahora, se perderán."
        confirmLabel="Descartar"
        cancelLabel="Seguir editando"
        nested
        status="idle"
        onConfirm={() => {
          setDiscardOpen(false);
          closeDialog();
        }}
        onCancel={() => setDiscardOpen(false)}
      />

      <ConfirmDialog
        open={dialogOpen && dialog?.type === "delete"}
        title="¿Eliminar este producto?"
        description={
          dialog?.type === "delete" ? (
            <>
              <strong className="font-semibold text-fg">{dialog.product.upcDescription || "Sin descripción"}</strong>
              {" · UPC "}
              <strong className="font-semibold tabular-nums text-fg">{dialog.product.upcCode}</strong>. Esta acción no se
              puede deshacer.
            </>
          ) : null
        }
        confirmLabel="Eliminar"
        status={deleteStatus}
        onConfirm={() => dialog?.type === "delete" && confirmDelete(dialog.product)}
        onCancel={closeDialog}
      />
    </AppShell>
  );
}
