"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { getMesas, getReservas, eliminarReserva } from "@/lib/api";
import ReservaForm from "@/components/ReservaForm";

interface Mesa {
  id: number;
  numero: number;
  capacidad: number;
  zona: string;
  estado: string;
}

interface Reserva {
  id: number;
  fecha: string;
  hora: string;
  personas: number;
  estado: string;
  notas?: string;
  mesa: Mesa;
}

const estiloEstado: Record<string, string> = {
  pendiente: "bg-ambar/20 text-vino-oscuro",
  confirmada: "bg-green-100 text-green-700",
  cancelada: "bg-red-100 text-red-700",
  completada: "bg-blue-100 text-blue-700",
};

export default function ReservasPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [cargando, setCargando] = useState(true);

  // Si no está logueado, lo mandamos a /login y al volver, regresa aquí mismo
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/reservas");
    }
  }, [status, router]);

  const cargarDatos = useCallback(async () => {
    if (!session?.user?.apiToken) return;
    setCargando(true);
    try {
      const [mesasData, reservasData] = await Promise.all([
        getMesas(),
        getReservas(session.user.apiToken),
      ]);
      setMesas(mesasData);
      setReservas(reservasData);
    } catch {
      // silencioso: el formulario mostrará su propio error si aplica
    } finally {
      setCargando(false);
    }
  }, [session]);

  useEffect(() => {
    if (status === "authenticated") {
      cargarDatos();
    }
  }, [status, cargarDatos]);

  async function handleCancelar(id: number) {
    if (!session?.user?.apiToken) return;
    if (!confirm("¿Seguro que quieres cancelar esta reserva?")) return;
    try {
      await eliminarReserva(session.user.apiToken, id);
      toast.success("Reserva cancelada.");
      cargarDatos();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo cancelar la reserva.");
    }
  }

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-vino-oscuro/60">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 md:px-8">
      <div className="mb-8 text-center">
        <h1 className="font-display text-3xl font-bold text-vino-oscuro md:text-4xl">Mis Reservas</h1>
        <p className="mt-2 text-vino-oscuro/70">Reserva tu mesa y revisa el estado de tus reservas.</p>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <ReservaForm
          mesas={mesas}
          token={session!.user.apiToken}
          onReservaCreada={cargarDatos}
        />

        <div>
          <h2 className="mb-4 font-display text-xl font-bold text-vino-oscuro">Historial</h2>

          {cargando && <p className="text-sm text-vino-oscuro/60">Cargando tus reservas...</p>}

          {!cargando && reservas.length === 0 && (
            <p className="rounded-lg bg-white p-4 text-sm text-vino-oscuro/60">
              Aún no tienes reservas. ¡Crea la primera con el formulario!
            </p>
          )}

          <ul className="space-y-3">
            {reservas.map((reserva) => (
              <li key={reserva.id} className="card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-vino-oscuro">
                      Mesa {reserva.mesa?.numero} · {reserva.mesa?.zona}
                    </p>
                    <p className="text-sm text-vino-oscuro/70">
                      {reserva.fecha} a las {reserva.hora?.slice(0, 5)} · {reserva.personas} personas
                    </p>
                    {reserva.notas && (
                      <p className="mt-1 text-xs italic text-vino-oscuro/50">"{reserva.notas}"</p>
                    )}
                  </div>
                  <span
                    className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      estiloEstado[reserva.estado] || "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {reserva.estado}
                  </span>
                </div>

                {(reserva.estado === "pendiente" || reserva.estado === "confirmada") && (
                  <button
                    onClick={() => handleCancelar(reserva.id)}
                    className="mt-3 text-sm font-semibold text-red-600 hover:underline"
                  >
                    Cancelar reserva
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}