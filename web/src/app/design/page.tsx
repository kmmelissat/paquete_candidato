/**
 * TEMPORAL — vista previa del design system para revisar cada paso. Se elimina al terminar el rediseño.
 */
const SURFACES = [
  ["bg-page", "bg-page"],
  ["bg-surface", "bg-surface"],
  ["bg-subtle", "bg-subtle"],
  ["bg-brand", "bg-brand"],
  ["bg-brand-hover", "bg-brand-hover"],
  ["bg-brand-subtle", "bg-brand-subtle"],
  ["bg-accent", "bg-accent"],
  ["bg-success", "bg-success"],
  ["bg-danger", "bg-danger"],
] as const;

const TYPE = [
  ["Display 40/44 bold", "text-display"],
  ["H1 26/32 bold", "text-h1"],
  ["H2 20/28 semibold", "text-h2"],
  ["Body 14/20", "text-body"],
  ["Label 12/16 semibold", "text-label"],
  ["Caption 12/16", "text-caption"],
] as const;

const RADII = [
  ["rounded-sm · 8", "rounded-sm"],
  ["rounded-md · 10", "rounded-md"],
  ["rounded-lg · 14", "rounded-lg"],
  ["rounded-xl · 18", "rounded-xl"],
] as const;

export default function DesignPage() {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-12 p-8">
      <header className="space-y-1">
        <h1 className="text-h1 text-fg">Design system · tokens</h1>
        <p className="text-body text-fg-muted">
          Vista temporal de revisión. Cambia el tema del sistema (claro/oscuro) para comparar.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-h2 text-fg">Colores</h2>
        <ul className="grid grid-cols-3 gap-4">
          {SURFACES.map(([name, cls]) => (
            <li key={name} className="space-y-2">
              <div className={`h-16 rounded-md border border-line ${cls}`} />
              <p className="text-caption text-fg-muted">{name}</p>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-4">
          <p className="rounded-md bg-surface px-4 py-3 text-body text-fg ring-1 ring-line">text-fg (primary)</p>
          <p className="rounded-md bg-surface px-4 py-3 text-body text-fg-muted ring-1 ring-line">text-fg-muted (secondary)</p>
          <p className="rounded-md bg-brand-subtle px-4 py-3 text-body text-brand-on-subtle">brand-on-subtle</p>
          <p className="rounded-md bg-brand px-4 py-3 text-body text-on-brand">on-brand</p>
          <p className="rounded-md bg-danger px-4 py-3 text-body text-on-danger">on-danger</p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-h2 text-fg">Tipografía · Plus Jakarta Sans</h2>
        <div className="space-y-3 rounded-lg bg-surface p-6 ring-1 ring-line">
          {TYPE.map(([label, cls]) => (
            <p key={cls} className={`${cls} text-fg`}>
              {label} — Catálogo de productos UPC
            </p>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-h2 text-fg">Radios</h2>
        <ul className="flex gap-4">
          {RADII.map(([label, cls]) => (
            <li key={cls} className="space-y-2">
              <div className={`size-20 bg-brand-subtle ring-1 ring-line ${cls}`} />
              <p className="text-caption text-fg-muted">{label}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-h2 text-fg">Espaciado</h2>
        <ul className="flex items-end gap-4">
          {[1, 2, 3, 4, 6, 8, 12].map((n) => (
            <li key={n} className="space-y-2 text-center">
              <div className="bg-brand" style={{ width: `${n * 4}px`, height: `${n * 4}px` }} />
              <p className="text-caption text-fg-muted">{n * 4}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
