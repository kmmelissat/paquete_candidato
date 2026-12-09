/** Estilos compartidos por los diálogos (Modal y ConfirmDialog). Las animaciones viven en globals.css. */

/** Fondo del tema (navy 40 % en claro, negro 55 % en oscuro) con un desenfoque mínimo. */
export const dialogOverlay = "ui-overlay fixed inset-0 z-50 bg-overlay backdrop-blur-[2px]";

/** Para un diálogo que se abre encima de otro: sin desenfoque, para no desenfocar dos veces el mismo fondo. */
export const dialogOverlayNested = "ui-overlay fixed inset-0 z-50 bg-overlay";

/** Tarjeta centrada: radio 20 px, padding 28 px, borde fino y una sombra muy suave. */
export const dialogContent =
  "ui-dialog fixed inset-0 z-50 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] overflow-y-auto rounded-[20px] border border-line bg-surface p-7 shadow-dialog focus:outline-none";
