import Image from "next/image";

/*
 * Panel de marca: foto de bodega de fondo. No cambia con el tema (colores fijos, no tokens).
 *
 * El PNG exportado de Figma ya trae un margen transparente de 16 px y esquinas de 18 px
 * (672×868 útiles dentro de 704×900). Para que no se vea un marco doble, la imagen se coloca
 * un poco más grande que el panel (2.38 % por lado en horizontal y 1.84 % en vertical,
 * que es esa proporción) y el margen queda fuera de vista con cualquier tamaño de pantalla.
 */
export function BrandPanel() {
  return (
    <aside className="relative m-4 hidden flex-1 overflow-hidden rounded-xl bg-[#0e0d0b] lg:block">
      <div className="absolute -inset-x-[2.38%] -inset-y-[1.84%]">
        <Image
          src="/login-warehouse.png"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover object-center"
        />
      </div>

      <div className="absolute bottom-0 left-0 p-12">
        <p className="text-display tracking-[-0.02em] text-white">
          Todo tu catálogo,
          <br />
          en un solo lugar.
        </p>
        <p className="mt-3 text-body" style={{ color: "#d5e1ef" }}>
          Consulta, registra y administra productos por código UPC.
        </p>
      </div>
    </aside>
  );
}
