"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { getMesas, eliminarMesa } from "@/lib/api";
import MesaForm from "@/components/MesaForm";

interface Mesa {
  id: number;
  numero: number;
  capacidad: number;
  zona: string;
  estado: string;
}

const colorEstado: Record<string, string> = {
  disponible: "bg-green-100 text-green-700",
  mantenimiento: "bg-ambar/20 text-vino-oscuro",
  inactiva: "bg-gray-100 text-gray-600",
};

export default function AdminMesasPage() {
  const { data: session } = useSession();
  const token = session?.user?.apiToken;

  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [mesaEditar, setMesaEditar] = useState<Mesa | null>(null);
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      setMesas(await getMesas());
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function handleEliminar(id: number) {
    if (!token) return;
    if (!confirm("¿Eliminar esta mesa? Esta acción no se puede deshacer.")) return;
    try {
      await eliminarMesa(token, id);
      toast.success("Mesa eliminada correctamente.");
      cargar();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo eliminar la mesa.");
    }
  }

  if (!token) return null;

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold text-vino-oscuro">Gestión de Mesas</h1>

      <div className="grid gap-6 lg:grid-cols-[1fr,1.3fr]">
        <MesaForm
          token={token}
          mesaEditar={mesaEditar}
          onGuardado={() => {
            setMesaEditar(null);
            cargar();
          }}
          onCancelar={() => setMesaEditar(null)}
        />

        <div className="card overflow-x-auto p-4">
          {cargando ? (
            <p className="text-sm text-vino-oscuro/60">Cargando mesas...</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-vino-oscuro/10 text-vino-oscuro/60">
                  <th className="py-2 pr-2">N°</th>
                  <th className="py-2 pr-2">Capacidad</th>
                  <th className="py-2 pr-2">Zona</th>
                  <th className="py-2 pr-2">Estado</th>
                  <th className="py-2">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {mesas.map((mesa) => (
                  <tr key={mesa.id} className="border-b border-vino-oscuro/5">
                    <td className="py-2 pr-2 font-semibold text-vino-oscuro">{mesa.numero}</td>
                    <td className="py-2 pr-2">{mesa.capacidad} pers.</td>
                    <td className="py-2 pr-2 capitalize">{mesa.zona}</td>
                    <td className="py-2 pr-2">
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${colorEstado[mesa.estado]}`}>
                        {mesa.estado}
                      </span>
                    </td>
                    <td className="flex gap-3 py-2">
                      <button
                        onClick={() => setMesaEditar(mesa)}
                        className="font-semibold text-terracota hover:underline"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleEliminar(mesa.id)}
                        className="font-semibold text-red-600 hover:underline"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}