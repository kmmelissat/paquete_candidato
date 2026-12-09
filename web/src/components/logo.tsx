import Image from "next/image";

/**
 * Logo horizontal (cubo + wordmark "Catálogo UPC"), exportado de Figma a public/.
 * SVG: no necesita optimización de imagen. Dimensiones originales: 224×45.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Image
      src="/logo_horixontal.svg"
      alt="Catálogo UPC"
      width={224}
      height={45}
      unoptimized
      priority
      className={`h-9 w-auto ${className}`}
    />
  );
}
