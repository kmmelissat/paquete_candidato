/**
 * Mensaje de error de un campo. Reserva siempre su altura (sin saltos de diseño) y el texto entra con
 * un fundido y un desplazamiento de -4 px a 0 en 150 ms.
 */
export function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <div className="min-h-[18px]">
      {message && (
        <p
          id={id}
          role="alert"
          className="text-caption text-danger transition-[opacity,transform] duration-150 ease-out starting:-translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0"
        >
          {message}
        </p>
      )}
    </div>
  );
}
