/** Estilos de botón compartidos por los diálogos y formularios (los tokens ya cubren claro y oscuro). */
const base =
  "inline-flex h-11 items-center justify-center gap-2 rounded-[12px] px-4 text-[14px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60 data-[busy=true]:disabled:opacity-100";

export const buttonStyles = {
  primary: `${base} bg-brand text-on-brand hover:bg-brand-hover`,
  secondary: `${base} border border-line-strong bg-surface text-fg hover:bg-subtle`,
  danger: `${base} bg-danger text-on-danger hover:opacity-90`,
};
