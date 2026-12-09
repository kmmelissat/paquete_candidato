import Image from "next/image";

const DARK_LOGO = "/logo_horixontal.svg"; // wordmark oscuro, para fondos claros
const LIGHT_LOGO = "/logo-light.svg"; // wordmark claro, para fondos oscuros

type LogoProps = {
  className?: string;
  /**
   * `auto` (por defecto) sigue el tema de la interfaz; `light` y `dark` fijan la versión
   * (el menú lateral usa `light` porque siempre está sobre el marco navy).
   */
  variant?: "auto" | "light" | "dark";
};

/**
 * Logo horizontal (cubo + wordmark "Catálogo UPC"), exportado de Figma a public/.
 * SVG: no necesita optimización de imagen. Dimensiones originales: 224×45.
 */
export function Logo({ className = "", variant = "auto" }: LogoProps) {
  const image = (src: string) => (
    <Image src={src} alt="Catálogo UPC" width={224} height={45} unoptimized priority className={`h-9 w-auto ${className}`} />
  );

  if (variant === "light") return image(LIGHT_LOGO);
  if (variant === "dark") return image(DARK_LOGO);
  return (
    <>
      <Image
        src={DARK_LOGO}
        alt="Catálogo UPC"
        width={224}
        height={45}
        unoptimized
        priority
        className={`logo-for-light h-9 w-auto ${className}`}
      />
      <Image
        src={LIGHT_LOGO}
        alt=""
        aria-hidden="true"
        width={224}
        height={45}
        unoptimized
        priority
        className={`logo-for-dark h-9 w-auto ${className}`}
      />
    </>
  );
}
