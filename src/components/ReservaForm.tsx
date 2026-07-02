"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { crearReserva } from "@/lib/api";

interface Mesa {
  id: number;
  numero: number;
  capacidad: number;
  zona: string;
  estado: string;
}

interface ReservaFormProps {
  mesas: Mesa[];
  token: string;
  onReservaCreada: () => void;
}

export default function ReservaForm({ mesas, token, onReservaCreada }: ReservaFormProps) {
  const [mesaId, setMesaId] = useState("");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [personas, setPersonas] = useState(2);
  const [notas, setNotas] = useState("");
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");
  const [cargando, setCargando] = useState(false);

  const mesasDisponibles = mesas.filter((m) => m.estado === "disponible");
  const hoy = new Date().toISOString().split("T")[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setExito("");

    if (!mesaId || !fecha || !hora) {
      setError("Completa todos los campos obligatorios.");
      return;
    }

    setCargando(true);
    try {
      await crearReserva(token, {
        mesaId: Number(mesaId),
        fecha,
        hora,
        personas,
        notas: notas || undefined,
      });
      setExito("¡Reserva creada exitosamente! Quedó en estado pendiente de confirmación.");
      toast.success("¡Reserva creada! Quedó pendiente de confirmación.");
      setMesaId("");
      setFecha("");
      setHora("");
      setPersonas(2);
      setNotas("");
      onReservaCreada();
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : "No se pudo crear la reserva.";
      setError(mensaje);
      toast.error(mensaje);
    } finally {
      setCargando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 p-6">
      <h3 className="font-display text-xl font-bold text-vino-oscuro">Nueva reserva</h3>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>
      )}
      {exito && (
        <div className="rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700">{exito}</div>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-vino-oscuro">Mesa *</label>
        <select
          value={mesaId}
          onChange={(e) => setMesaId(e.target.value)}
          className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
          required
        >
          <option value="">Selecciona una mesa</option>
          {mesasDisponibles.map((mesa) => (
            <option key={mesa.id} value={mesa.id}>
              Mesa {mesa.numero} — {mesa.zona} (hasta {mesa.capacidad} personas)
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-vino-oscuro">Fecha *</label>
          <input
            type="date"
            min={hoy}
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-vino-oscuro">Hora *</label>
          <input
            type="time"
            value={hora}
            onChange={(e) => setHora(e.target.value)}
            className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
            required
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-vino-oscuro">Número de personas *</label>
        <input
          type="number"
          min={1}
          max={20}
          value={personas}
          onChange={(e) => setPersonas(Number(e.target.value))}
          className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
          required
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-vino-oscuro">Notas (opcional)</label>
        <textarea
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
          rows={3}
          placeholder="Ej. Celebración de cumpleaños, alergias, preferencias..."
          className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
        />
      </div>

      <button type="submit" disabled={cargando} className="btn-primary w-full disabled:opacity-60">
        {cargando ? "Creando reserva..." : "Confirmar reserva"}
      </button>
    </form>
  );
}