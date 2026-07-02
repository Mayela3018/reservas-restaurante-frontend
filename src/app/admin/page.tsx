"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { getReservas, getMesas, getUsuarios, getPlatosAdmin } from "@/lib/api";

interface Reserva {
  id: number;
  fecha: string;
  hora: string;
  personas: number;
  estado: string;
  mesa: { numero: number; zona: string };
  cliente: { nombre: string; email: string };
}

interface Mesa {
  id: number;
  estado: string;
}

interface Tarjeta {
  label: string;
  valor: string | number;
  icono: string;
  color: string;
}

const colorEstado: Record<string, string> = {
  pendiente: "bg-ambar",
  confirmada: "bg-green-500",
  cancelada: "bg-red-400",
  completada: "bg-blue-400",
};

export default function AdminDashboardPage() {
  const { data: session } = useSession();
  const token = session?.user?.apiToken;
  const esAdmin = session?.user?.rol === "administrador";

  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [totalUsuarios, setTotalUsuarios] = useState<number | null>(null);
  const [totalPlatos, setTotalPlatos] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    if (!token) return;
    setCargando(true);
    try {
      const [reservasData, mesasData] = await Promise.all([getReservas(token), getMesas()]);
      setReservas(reservasData);
      setMesas(mesasData);

      if (esAdmin) {
        const [usuariosData, platosData] = await Promise.all([
          getUsuarios(token),
          getPlatosAdmin(token),
        ]);
        setTotalUsuarios(usuariosData.length);
        setTotalPlatos(platosData.length);
      }
    } finally {
      setCargando(false);
    }
  }, [token, esAdmin]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const hoy = new Date().toISOString().split("T")[0];

  const reservasHoy = reservas.filter((r) => r.fecha === hoy).length;
  const pendientes = reservas.filter((r) => r.estado === "pendiente").length;
  const confirmadas = reservas.filter((r) => r.estado === "confirmada").length;
  const mesasDisponibles = mesas.filter((m) => m.estado === "disponible").length;

  const porEstado = ["pendiente", "confirmada", "cancelada", "completada"].map((estado) => ({
    estado,
    total: reservas.filter((r) => r.estado === estado).length,
  }));
  const maxEstado = Math.max(1, ...porEstado.map((e) => e.total));

  const recientes = [...reservas]
    .sort((a, b) => (a.fecha + a.hora < b.fecha + b.hora ? 1 : -1))
    .slice(0, 5);

  const tarjetas: Tarjeta[] = [
    { label: "Reservas hoy", valor: reservasHoy, icono: "📅", color: "from-terracota to-naranja" },
    { label: "Pendientes", valor: pendientes, icono: "⏳", color: "from-ambar to-naranja" },
    { label: "Confirmadas", valor: confirmadas, icono: "✅", color: "from-green-400 to-green-500" },
    { label: "Mesas disponibles", valor: `${mesasDisponibles}/${mesas.length}`, icono: "🍽️", color: "from-vino-medio to-vino-oscuro" },
  ];

  if (esAdmin) {
    tarjetas.push(
      { label: "Usuarios", valor: totalUsuarios ?? "—", icono: "👥", color: "from-blue-400 to-blue-500" },
      { label: "Platos en carta", valor: totalPlatos ?? "—", icono: "📖", color: "from-purple-400 to-purple-500" }
    );
  }

  if (!token) return null;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-vino-oscuro">
            Hola, {session?.user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-sm text-vino-oscuro/60">Resumen general de Sabor Criollo</p>
        </div>
        <Link href="/admin/reservas" className="btn-primary">
          Ver todas las reservas
        </Link>
      </div>

      {cargando ? (
        <p className="text-sm text-vino-oscuro/60">Cargando estadísticas...</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {tarjetas.map((t) => (
              <div key={t.label} className={`card overflow-hidden bg-gradient-to-br ${t.color} p-5 text-white`}>
                <div className="mb-2 text-2xl">{t.icono}</div>
                <p className="text-3xl font-bold">{t.valor}</p>
                <p className="text-sm text-white/85">{t.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <h3 className="mb-4 font-display text-lg font-bold text-vino-oscuro">
                Reservas por estado
              </h3>
              <div className="space-y-3">
                {porEstado.map((e) => (
                  <div key={e.estado}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="capitalize text-vino-oscuro/80">{e.estado}</span>
                      <span className="font-semibold text-vino-oscuro">{e.total}</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-vino-oscuro/5">
                      <div
                        className={`h-full rounded-full ${colorEstado[e.estado]} transition-all`}
                        style={{ width: `${(e.total / maxEstado) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="mb-4 font-display text-lg font-bold text-vino-oscuro">Últimas reservas</h3>
              {recientes.length === 0 ? (
                <p className="text-sm text-vino-oscuro/60">Aún no hay reservas registradas.</p>
              ) : (
                <ul className="space-y-3">
                  {recientes.map((r) => (
                    <li key={r.id} className="flex items-center justify-between border-b border-vino-oscuro/5 pb-2 text-sm last:border-0">
                      <div>
                        <p className="font-semibold text-vino-oscuro">{r.cliente?.nombre}</p>
                        <p className="text-vino-oscuro/60">
                          Mesa {r.mesa?.numero} · {r.fecha} · {r.hora?.slice(0, 5)}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold capitalize text-white ${colorEstado[r.estado]}`}
                      >
                        {r.estado}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}