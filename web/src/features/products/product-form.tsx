"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState, type KeyboardEvent } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { AuditFields } from "@/components/audit-fields";
import { buttonStyles } from "@/components/button-styles";
import { Collapsible } from "@/components/collapsible";
import { FieldError } from "@/components/field-error";
import { LoadingButton } from "@/components/loading-button";
import { Reveal } from "@/components/reveal";
import { Select } from "@/components/select";
import { useToast } from "@/components/toast";
import { api, ApiError } from "@/lib/api";
import type { Category, Product, RejectedRow, SubCategory } from "@/lib/types";

const schema = z.object({
  upcCode: z
    .string()
    .trim()
    .min(1, "El código UPC (upcCode) es obligatorio")
    .regex(/^\d{12}$/, "El código UPC debe ser un número de 12 dígitos"),
  upcDescription: z.string().trim().max(255, "Máximo 255 caracteres"),
  categoryCode: z.string().min(1, "La categoría (categoryCode) es obligatoria"),
  subCategoryCode: z.string().min(1, "La subcategoría (subCategoryCode) es obligatoria"),
});

type FormValues = z.infer<typeof schema>;

/** Tiempo que se muestra el check de guardado antes de cerrar el diálogo. */
const SAVED_CHECK_MS = 450;
const UPC_LENGTH = 12;
const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

const nowIso = () => new Date().toISOString().replace(/\.\d{3}Z$/, "Z");

interface ProductFormProps {
  token: string;
  username: string;
  /** Si viene, se edita; si no, se crea. */
  product?: Product;
  /** Valores iniciales al crear desde una fila con error del CSV. */
  prefill?: RejectedRow["data"];
  onSaved: (message: string, saved: Product) => void;
  onCancel: () => void;
  onUnauthorized: () => void;
  /** Avisa al diálogo si hay cambios sin guardar (`dirty`) o un guardado en curso (`busy`). */
  onStateChange?: (state: { dirty: boolean; busy: boolean }) => void;
}

const labelClass = "text-[13px] font-medium text-fg/85";
const inputBase =
  "h-11 w-full rounded-[12px] border bg-surface px-3 text-[14px] text-fg transition-[border-color,box-shadow] duration-150 placeholder:text-fg-muted focus:outline-none";
const inputState = (hasError: boolean) =>
  hasError
    ? "border-danger focus:border-danger focus:ring-[3px] focus:ring-danger/15"
    : "border-line hover:border-line-strong focus:border-brand focus:ring-[3px] focus:ring-brand/15";

function Required() {
  return (
    <span aria-hidden="true" className="text-danger">
      {" "}
      *
    </span>
  );
}

export function ProductForm({
  token,
  username,
  product,
  prefill,
  onSaved,
  onCancel,
  onUnauthorized,
  onStateChange,
}: ProductFormProps) {
  const toast = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [apiMessages, setApiMessages] = useState<string[] | null>(null);
  const [saved, setSaved] = useState(false);
  /** Cambia al elegir otra categoría: remonta la subcategoría para señalar con un fundido que se reinició. */
  const [subKey, setSubKey] = useState(0);

  // Campos de auditoría tal como se envían al guardar.
  const [audit] = useState(() => ({
    dateAdded: product?.dateAdded ?? (prefill && ISO_UTC.test(prefill.dateAdded) ? prefill.dateAdded : nowIso()),
    addedBy: product?.addedBy ?? (prefill?.addedBy || username),
    updatedDate: nowIso(),
    modifiedBy: username,
  }));

  const {
    handleSubmit,
    control,
    setValue,
    getValues,
    setError,
    clearErrors,
    register,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    // Se valida al salir del campo y al enviar, no mientras se escribe.
    mode: "onBlur",
    reValidateMode: "onBlur",
    defaultValues: {
      upcCode: product?.upcCode ?? prefill?.upcCode ?? "",
      upcDescription: product?.upcDescription ?? prefill?.upcDescription ?? "",
      categoryCode: product?.categoryCode ?? prefill?.categoryCode ?? "",
      subCategoryCode: product?.subCategoryCode ?? prefill?.subCategoryCode ?? "",
    },
  });

  const categoryCode = useWatch({ control, name: "categoryCode" });
  const upcCode = useWatch({ control, name: "upcCode" });

  useEffect(() => {
    onStateChange?.({ dirty: isDirty, busy: isSubmitting });
  }, [isDirty, isSubmitting, onStateChange]);

  useEffect(() => {
    api
      .listCategories(token)
      .then((list) => {
        setCategories(list);
        // Un código del CSV que no existe se limpia para que se elija de la lista.
        const current = getValues("categoryCode");
        if (current && !list.some((c) => c.code === current)) setValue("categoryCode", "");
      })
      .catch((e) => (e instanceof ApiError && e.status === 401 ? onUnauthorized() : toast.error(e.message)));
  }, [token, onUnauthorized, toast, getValues, setValue]);

  // Selección dependiente: solo se muestran las subcategorías de la categoría elegida.
  useEffect(() => {
    if (!categoryCode) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSubCategories([]);
      return;
    }
    let cancelled = false;
    api
      .listSubCategories(token, categoryCode)
      .then((list) => {
        if (cancelled) return;
        setSubCategories(list);
        const current = getValues("subCategoryCode");
        if (current && !list.some((s) => s.code === current)) setValue("subCategoryCode", "");
      })
      .catch((e) => !cancelled && (e instanceof ApiError && e.status === 401 ? onUnauthorized() : toast.error(e.message)));
    return () => {
      cancelled = true;
    };
  }, [categoryCode, token, onUnauthorized, toast, getValues, setValue]);

  /** Errores 400 del API se listan en el formulario; el resto (red, 500…) sale como aviso rojo. */
  function handleApiError(e: unknown) {
    if (e instanceof ApiError && e.status === 401) return onUnauthorized();
    if (e instanceof ApiError && e.status === 400) return setApiMessages(e.messages);
    toast.error(e instanceof ApiError ? e.message : "Ocurrió un error inesperado. Inténtalo de nuevo.");
  }

  async function onSubmit(values: FormValues) {
    setApiMessages(null);
    try {
      // Aviso rápido: se revisa el listado completo antes de enviar (HU-02 #5).
      const all = await api.listProducts(token);
      if (all.some((p) => p.upcCode === values.upcCode && p.id !== product?.id)) {
        setError("upcCode", { message: `El código UPC ${values.upcCode} ya existe en el catálogo` }, { shouldFocus: true });
        return;
      }
      const payload = { ...values, ...audit };
      const result = product ? await api.updateProduct(token, product.id, payload) : await api.createProduct(token, payload);
      // Check breve antes de cerrar el diálogo.
      setSaved(true);
      await new Promise((resolve) => setTimeout(resolve, SAVED_CHECK_MS));
      onSaved(product ? "Cambios guardados." : "Producto creado.", result);
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setError("upcCode", { message: e.message }, { shouldFocus: true });
        return;
      }
      handleApiError(e);
    }
  }

  // Cmd/Ctrl + Enter envía el formulario desde cualquier campo.
  function onKeyDown(e: KeyboardEvent<HTMLFormElement>) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      void handleSubmit(onSubmit)();
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} onKeyDown={onKeyDown} noValidate className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="upcCode" className={labelClass}>
          Código UPC
          <Required />
        </label>
        <Controller
          control={control}
          name="upcCode"
          render={({ field }) => (
            <div className="relative">
              <input
                id="upcCode"
                ref={field.ref}
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                // Solo dígitos, hasta 12.
                onChange={(e) => field.onChange(e.target.value.replace(/\D/g, "").slice(0, UPC_LENGTH))}
                inputMode="numeric"
                autoComplete="off"
                aria-invalid={!!errors.upcCode}
                aria-describedby={errors.upcCode ? "upcCode-error" : undefined}
                className={`${inputBase} ${inputState(!!errors.upcCode)} pr-14 font-mono font-light tabular-nums`}
              />
              {upcCode.length > 0 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-caption tabular-nums text-fg-muted"
                >
                  {upcCode.length}/{UPC_LENGTH}
                </span>
              )}
            </div>
          )}
        />
        <FieldError id="upcCode-error" message={errors.upcCode?.message} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="upcDescription" className={labelClass}>
          Descripción
        </label>
        <input
          id="upcDescription"
          autoComplete="off"
          aria-invalid={!!errors.upcDescription}
          aria-describedby={errors.upcDescription ? "upcDescription-error" : undefined}
          className={`${inputBase} ${inputState(!!errors.upcDescription)}`}
          {...register("upcDescription")}
        />
        <FieldError id="upcDescription-error" message={errors.upcDescription?.message} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="categoryCode" className={labelClass}>
            Categoría
            <Required />
          </label>
          <Controller
            control={control}
            name="categoryCode"
            render={({ field }) => (
              <Select
                id="categoryCode"
                ref={field.ref}
                value={field.value}
                // Al cambiar la categoría se limpia la subcategoría y se avisa con un fundido.
                onValueChange={(value) => {
                  field.onChange(value);
                  setValue("subCategoryCode", "", { shouldValidate: false });
                  // Elegir de la lista no dispara blur: el aviso de obligatorio se quita aquí.
                  clearErrors("categoryCode");
                  setSubKey((n) => n + 1);
                }}
                options={categories.map((c) => ({ value: c.code, label: c.code, badge: true }))}
                placeholder="Selecciona…"
                invalid={!!errors.categoryCode}
                aria-describedby={errors.categoryCode ? "categoryCode-error" : undefined}
              />
            )}
          />
          <FieldError id="categoryCode-error" message={errors.categoryCode?.message} />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="subCategoryCode" className={labelClass}>
            Subcategoría
            <Required />
          </label>
          <div key={subKey} className={subKey > 0 ? "ui-fade-reset" : undefined}>
            <Controller
              control={control}
              name="subCategoryCode"
              render={({ field }) => (
                <Select
                  id="subCategoryCode"
                  ref={field.ref}
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value);
                    clearErrors("subCategoryCode");
                  }}
                  options={subCategories.map((sc) => ({ value: sc.code, label: sc.code, badge: true }))}
                  placeholder={categoryCode ? "Selecciona…" : "Primero elige una categoría"}
                  disabled={!categoryCode}
                  invalid={!!errors.subCategoryCode}
                  aria-describedby={errors.subCategoryCode ? "subCategoryCode-error" : undefined}
                />
              )}
            />
          </div>
          <FieldError id="subCategoryCode-error" message={errors.subCategoryCode?.message} />
        </div>
      </div>

      {/* HU-02 #7: se muestran exactamente los valores que se van a enviar al guardar. */}
      <Collapsible title="Auditoría (UTC)" defaultOpen>
        <AuditFields {...audit} />
      </Collapsible>

      {apiMessages && (
        <Reveal>
          <ul role="alert" className="list-disc rounded-[10px] bg-subtle py-2.5 pl-8 pr-3 text-body text-danger">
            {apiMessages.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </Reveal>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className={buttonStyles.secondary}>
          Cancelar
        </button>
        <LoadingButton
          type="submit"
          status={saved ? "done" : isSubmitting ? "loading" : "idle"}
          className={buttonStyles.primary}
          title="Guardar (Cmd/Ctrl + Enter)"
        >
          Guardar
        </LoadingButton>
      </div>
    </form>
  );
}
