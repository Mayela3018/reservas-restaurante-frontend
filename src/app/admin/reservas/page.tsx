"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { getReservas, cambiarEstadoReserva } from "@/lib/api";

interface Reserva {
  id: number;
  fecha: string;
  hora: string;
  personas: number;
  estado: string;
  notas?: string;
  mesa: { numero: number; zona: string };
  cliente: { nombre: string; email: string; telefono?: string };
}

const estados = ["pendiente", "confirmada", "cancelada", "completada"];

const colorEstado: Record<string, string> = {
  pendiente: "bg-ambar/20 text-vino-oscuro",
  confirmada: "bg-green-100 text-green-700",
  cancelada: "bg-red-100 text-red-700",
  completada: "bg-blue-100 text-blue-700",
};

export default function AdminReservasPage() {
  const { data: session } = useSession();
  const token = session?.user?.apiToken;

  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [filtro, setFiltro] = useState("");
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    if (!token) return;
    setCargando(true);
    try {
      setReservas(await getReservas(token));
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function handleCambiarEstado(id: number, estado: string) {
    if (!token) return;
    try {
      await cambiarEstadoReserva(token, id, estado);
      toast.success(`Reserva actualizada a "${estado}".`);
      cargar();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo actualizar el estado.");
    }
  }

  const reservasFiltradas = filtro ? reservas.filter((r) => r.estado === filtro) : reservas;

  if (!token) return null;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-vino-oscuro">Gestión de Reservas</h1>

        <select
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          className="rounded-lg border border-vino-oscuro/20 px-3 py-2 text-sm focus:border-terracota focus:outline-none"
        >
          <option value="">Todos los estados</option>
          {estados.map((e) => (
            <option key={e} value={e} className="capitalize">
              {e}
            </option>
          ))}
        </select>
      </div>

      {cargando && <p className="text-sm text-vino-oscuro/60">Cargando reservas...</p>}

      {!cargando && reservasFiltradas.length === 0 && (
        <p className="card p-6 text-center text-sm text-vino-oscuro/60">No hay reservas para mostrar.</p>
      )}

      <div className="space-y-3">
        {reservasFiltradas.map((reserva) => (
          <div key={reserva.id} className="card flex flex-wrap items-center justify-between gap-4 p-4">
            <div>
              <p className="font-semibold text-vino-oscuro">
                {reserva.cliente?.nombre} · Mesa {reserva.mesa?.numero} ({reserva.mesa?.zona})
              </p>
              <p className="text-sm text-vino-oscuro/70">
                {reserva.fecha} a las {reserva.hora?.slice(0, 5)} · {reserva.personas} personas
              </p>
              <p className="text-xs text-vino-oscuro/50">
                {reserva.cliente?.email} {reserva.cliente?.telefono ? `· ${reserva.cliente.telefono}` : ""}
              </p>
              {reserva.notas && (
                <p className="mt-1 text-xs italic text-vino-oscuro/50">"{reserva.notas}"</p>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${colorEstado[reserva.estado]}`}>
                {reserva.estado}
              </span>
              <select
                value={reserva.estado}
                onChange={(e) => handleCambiarEstado(reserva.id, e.target.value)}
                className="rounded-lg border border-vino-oscuro/20 px-2 py-1.5 text-sm capitalize focus:border-terracota focus:outline-none"
              >
                {estados.map((e) => (
                  <option key={e} value={e} className="capitalize">
                    {e}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}