import Image from "next/image";

interface Plato {
  id: number;
  nombre: string;
  descripcion?: string;
  precio: string | number;
  categoria: string;
  destacado?: boolean;
  disponible?: boolean;
  imagenUrl?: string;
}

const iconosPorCategoria: Record<string, string> = {
  entrada: "🥗",
  fondo: "🍽️",
  postre: "🍮",
  bebida: "🥤",
};

export default function PlatoCard({ plato }: { plato: Plato }) {
  return (
    <div className="card relative flex flex-col overflow-hidden">
      {plato.destacado && (
        <span className="absolute right-3 top-3 z-10 rounded-full bg-ambar px-3 py-1 text-xs font-bold text-vino-oscuro">
          ⭐ Destacado
        </span>
      )}

      <div className="relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br from-ambar/60 to-naranja/60 text-5xl">
        {plato.imagenUrl ? (
          <Image
            src={plato.imagenUrl}
            alt={plato.nombre}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover"
          />
        ) : (
          iconosPorCategoria[plato.categoria] || "🍴"
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1 flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-bold text-vino-oscuro">{plato.nombre}</h3>
          <span className="whitespace-nowrap font-semibold text-terracota">S/ {plato.precio}</span>
        </div>

        {plato.descripcion && (
          <p className="mb-3 flex-1 text-sm text-vino-oscuro/70">{plato.descripcion}</p>
        )}

        <span className="mt-auto w-fit rounded-full bg-vino-oscuro/5 px-3 py-1 text-xs font-medium capitalize text-vino-oscuro/70">
          {plato.categoria}
        </span>
      </div>
    </div>
  );
}