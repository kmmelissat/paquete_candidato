import { Select } from "@/components/select";

const ALL = "__all__";

type FilterChipProps = {
  label: string;
  value: string;
  /** Opciones concretas; se añade automáticamente "Todas" para quitar el filtro. */
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
};

/** Filtro con forma de chip: el mismo desplegable accesible que usan los formularios, en versión compacta. */
export function FilterChip({ label, value, options, onChange }: FilterChipProps) {
  return (
    <Select
      variant="chip"
      value={value}
      onValueChange={(next) => onChange(next === ALL ? "" : next)}
      options={[{ value: ALL, label: "Todas" }, ...options]}
      placeholder={label}
      chipLabel={label}
      aria-describedby={undefined}
    />
  );
}
