import { ChevronDownIcon } from "@/components/icons";

type FilterChipProps = {
  label: string;
  value: string;
  /** La opción con valor "" es "sin filtro". */
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
};

/** Filtro con forma de chip. Es un <select> nativo, así que funciona con teclado y lectores de pantalla. */
export function FilterChip({ label, value, options, onChange }: FilterChipProps) {
  const active = value !== "";
  return (
    <label className="relative inline-flex">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-9 cursor-pointer appearance-none rounded-full border bg-surface pl-4 pr-9 text-[13px] font-medium transition-colors duration-150 hover:bg-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${active ? "border-brand text-brand-on-subtle" : "border-line text-fg"}`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-fg-muted" />
    </label>
  );
}
