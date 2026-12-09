import Image from "next/image";

/**
 * Logo horizontal (cubo + wordmark "Catálogo UPC"), exportado de Figma a public/.
 * `light` es la versión para fondos oscuros (el marco navy). SVG: no necesita optimización. Original: 224×45.
 */
export function Logo({ className = "", variant = "dark" }: { className?: string; variant?: "dark" | "light" }) {
  return (
    <Image
      src={variant === "light" ? "/logo-light.svg" : "/logo_horixontal.svg"}
      alt="Catálogo UPC"
      width={224}
      height={45}
      unoptimized
      priority
      className={`h-9 w-auto ${className}`}
    />
  );
}
