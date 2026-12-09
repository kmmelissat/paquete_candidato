"use client";

import * as RadixSelect from "@radix-ui/react-select";
import { useEffect, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { CheckIcon, ChevronDownIcon, SearchIcon } from "@/components/icons";

export interface SelectOption {
  value: string;
  label: string;
  /** Muestra el texto dentro de un badge pequeño (por ejemplo, un código de categoría). */
  badge?: boolean;
}

interface SelectProps {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder: string;
  disabled?: boolean;
  invalid?: boolean;
  /** `field` es como un input (formularios); `chip` es la versión compacta para filtros. */
  variant?: "field" | "chip";
  /** En `chip`, texto que se antepone al valor elegido (por ejemplo "Categoría: BEB"). */
  chipLabel?: string;
  /** Con más opciones que esta cantidad aparece un buscador dentro de la lista. */
  searchThreshold?: number;
  ref?: Ref<HTMLButtonElement>;
  "aria-describedby"?: string;
}

function OptionLabel({ option }: { option: SelectOption }) {
  if (!option.badge) return <>{option.label}</>;
  return (
    <span className="rounded-full bg-brand-subtle px-2 py-0.5 text-[12px] font-semibold text-brand-on-subtle">
      {option.label}
    </span>
  );
}

/**
 * Lista desplegable accesible (Radix Select): teclado completo y lector de pantalla. Misma apariencia que un input
 * o, en versión `chip`, como filtro. Se anima con las clases `ui-popover` de globals.css.
 */
export function Select({
  id,
  value,
  onValueChange,
  options,
  placeholder,
  disabled,
  invalid,
  variant = "field",
  chipLabel,
  searchThreshold = 8,
  ref,
  "aria-describedby": describedBy,
}: SelectProps) {
  const [query, setQuery] = useState("");
  const searchable = options.length > searchThreshold;
  const visible = query ? options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase())) : options;
  const selected = options.find((o) => o.value === value);

  const triggerClass =
    variant === "chip"
      ? `group inline-flex h-9 items-center gap-2 rounded-full border bg-surface pl-4 pr-3 text-[13px] font-medium transition-colors duration-150 hover:bg-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${value ? "border-brand text-brand-on-subtle" : "border-line text-fg"}`
      : `group flex h-11 w-full items-center justify-between gap-2 rounded-[12px] border bg-surface px-3 text-left text-[14px] text-fg transition-[border-color,box-shadow] duration-150 focus:outline-none disabled:cursor-not-allowed disabled:bg-subtle disabled:text-fg-muted data-[placeholder]:text-fg-muted ${invalid ? "border-danger focus:border-danger focus:ring-[3px] focus:ring-danger/15" : "border-line hover:border-[#C3C8D0] focus:border-brand focus:ring-[3px] focus:ring-brand/15 data-[state=open]:border-brand data-[state=open]:ring-[3px] data-[state=open]:ring-brand/15"}`;

  return (
    <RadixSelect.Root
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      onOpenChange={(open) => !open && setQuery("")}
    >
      <RadixSelect.Trigger
        ref={ref}
        id={id}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={triggerClass}
      >
        <RadixSelect.Value placeholder={placeholder}>
          {variant === "chip" && selected ? `${chipLabel ?? placeholder}: ${selected.label}` : undefined}
        </RadixSelect.Value>
        <RadixSelect.Icon className="text-fg-muted transition-transform duration-200 ease-out group-data-[state=open]:rotate-180">
          <ChevronDownIcon className="size-4" />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>

      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={6}
          align={variant === "chip" ? "start" : undefined}
          className={`ui-popover z-[60] flex max-h-[min(280px,var(--radix-select-content-available-height))] flex-col overflow-hidden rounded-[12px] border border-line bg-surface shadow-[0_8px_24px_rgba(14,27,46,0.10)] ${variant === "chip" ? "min-w-[14rem]" : "w-[var(--radix-select-trigger-width)]"}`}
        >
          {searchable && <SearchBox value={query} onChange={setQuery} />}
          <RadixSelect.Viewport className="overflow-y-auto p-1">
            {visible.map((option) => (
              <RadixSelect.Item
                key={option.value}
                value={option.value}
                className="flex h-9 cursor-pointer select-none items-center justify-between gap-2 rounded-[8px] px-3 text-[14px] text-fg outline-none data-[highlighted]:bg-brand-subtle data-[state=checked]:font-semibold"
              >
                <RadixSelect.ItemText>
                  <OptionLabel option={option} />
                </RadixSelect.ItemText>
                <RadixSelect.ItemIndicator>
                  <CheckIcon className="size-4 text-brand" />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
            {visible.length === 0 && <p className="px-3 py-2 text-[13px] text-fg-muted">Sin resultados</p>}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}

/** Buscador dentro de la lista. Detiene el teclado para que Radix no lo trate como búsqueda por letra. */
function SearchBox({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Radix enfoca la opción al abrir; se devuelve el foco al buscador una vez posicionada la lista.
  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(timer);
  }, []);

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      e.currentTarget.closest("[role=listbox], [data-radix-select-viewport]")?.parentElement
        ?.querySelector<HTMLElement>("[role=option]")
        ?.focus();
      return;
    }
    if (e.key !== "Escape") e.stopPropagation();
  }

  return (
    <div className="relative border-b border-line p-1">
      <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-fg-muted" />
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Buscar…"
        aria-label="Buscar en la lista"
        className="h-9 w-full rounded-[8px] bg-page pl-9 pr-3 text-[14px] text-fg placeholder:text-fg-muted focus:outline-none"
      />
    </div>
  );
}
