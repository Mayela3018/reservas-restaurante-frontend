"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { crearMesa, actualizarMesa } from "@/lib/api";

interface Mesa {
  id: number;
  numero: number;
  capacidad: number;
  zona: string;
  estado: string;
}

interface MesaFormProps {
  token: string;
  mesaEditar?: Mesa | null;
  onGuardado: () => void;
  onCancelar?: () => void;
}

export default function MesaForm({ token, mesaEditar, onGuardado, onCancelar }: MesaFormProps) {
  const [numero, setNumero] = useState("");
  const [capacidad, setCapacidad] = useState("");
  const [zona, setZona] = useState("interior");
  const [estado, setEstado] = useState("disponible");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (mesaEditar) {
      setNumero(String(mesaEditar.numero));
      setCapacidad(String(mesaEditar.capacidad));
      setZona(mesaEditar.zona);
      setEstado(mesaEditar.estado);
    } else {
      setNumero("");
      setCapacidad("");
      setZona("interior");
      setEstado("disponible");
    }
  }, [mesaEditar]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!numero || !capacidad) {
      setError("Número y capacidad son obligatorios.");
      return;
    }

    setCargando(true);
    try {
      const payload = { numero: Number(numero), capacidad: Number(capacidad), zona, estado };

      if (mesaEditar) {
        await actualizarMesa(token, mesaEditar.id, payload);
        toast.success(`Mesa ${payload.numero} actualizada.`);
      } else {
        await crearMesa(token, payload);
        toast.success(`Mesa ${payload.numero} creada correctamente.`);
      }

      onGuardado();
      if (!mesaEditar) {
        setNumero("");
        setCapacidad("");
        setZona("interior");
        setEstado("disponible");
      }
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : "No se pudo guardar la mesa.";
      setError(mensaje);
      toast.error(mensaje);
    } finally {
      setCargando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 p-6">
      <h3 className="font-display text-lg font-bold text-vino-oscuro">
        {mesaEditar ? `Editar Mesa ${mesaEditar.numero}` : "Nueva mesa"}
      </h3>

      {error && <div className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-vino-oscuro">Número *</label>
          <input
            type="number"
            min={1}
            value={numero}
            onChange={(e) => setNumero(e.target.value)}
            className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-vino-oscuro">Capacidad *</label>
          <input
            type="number"
            min={1}
            max={30}
            value={capacidad}
            onChange={(e) => setCapacidad(e.target.value)}
            className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
            required
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-vino-oscuro">Zona</label>
          <select
            value={zona}
            onChange={(e) => setZona(e.target.value)}
            className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
          >
            <option value="interior">Interior</option>
            <option value="terraza">Terraza</option>
            <option value="balcon">Balcón</option>
            <option value="privado">Privado</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-vino-oscuro">Estado</label>
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
          >
            <option value="disponible">Disponible</option>
            <option value="mantenimiento">Mantenimiento</option>
            <option value="inactiva">Inactiva</option>
          </select>
        </div>
      </div>

      <div className="flex gap-3">
        <button type="submit" disabled={cargando} className="btn-primary flex-1 disabled:opacity-60">
          {cargando ? "Guardando..." : mesaEditar ? "Actualizar mesa" : "Crear mesa"}
        </button>
        {mesaEditar && onCancelar && (
          <button type="button" onClick={onCancelar} className="btn-secondary">
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}