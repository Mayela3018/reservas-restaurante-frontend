"use client";

import { useEffect, useState } from "react";
import { getPlatos } from "@/lib/api";
import PlatoCard from "@/components/PlatoCard";

interface Plato {
  id: number;
  nombre: string;
  descripcion?: string;
  precio: string;
  categoria: string;
  destacado: boolean;
  disponible: boolean;
}

const categorias = [
  { valor: "", label: "Todos" },
  { valor: "entrada", label: "Entradas" },
  { valor: "fondo", label: "Fondos" },
  { valor: "postre", label: "Postres" },
  { valor: "bebida", label: "Bebidas" },
];

export default function CartaPage() {
  const [platos, setPlatos] = useState<Plato[]>([]);
  const [categoriaActiva, setCategoriaActiva] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargar() {
      setCargando(true);
      setError("");
      try {
        const data = await getPlatos(categoriaActiva || undefined);
        setPlatos(data);
      } catch {
        setError("No se pudo cargar la carta en este momento. Intenta nuevamente más tarde.");
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, [categoriaActiva]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-8">
      <div className="mb-10 text-center">
        <h1 className="font-display text-3xl font-bold text-vino-oscuro md:text-4xl">Nuestra Carta</h1>
        <p className="mt-2 text-vino-oscuro/70">
          Descubre los sabores tradicionales que preparamos con dedicación cada día.
        </p>
      </div>

      {/* Filtros de categoría */}
      <div className="mb-8 flex flex-wrap justify-center gap-2">
        {categorias.map((cat) => (
          <button
            key={cat.valor}
            onClick={() => setCategoriaActiva(cat.valor)}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
              categoriaActiva === cat.valor
                ? "bg-terracota text-white"
                : "bg-white text-vino-oscuro hover:bg-vino-oscuro/5"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {cargando && <p className="text-center text-vino-oscuro/60">Cargando la carta...</p>}
      {error && <p className="text-center text-red-600">{error}</p>}

      {!cargando && !error && platos.length === 0 && (
        <p className="text-center text-vino-oscuro/60">No hay platos disponibles en esta categoría.</p>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {platos.map((plato) => (
          <PlatoCard key={plato.id} plato={plato} />
        ))}
      </div>
    </div>
  );
}