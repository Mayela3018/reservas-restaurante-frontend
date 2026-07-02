"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { getPlatosAdmin, crearPlato, actualizarPlato, eliminarPlato } from "@/lib/api";

interface Plato {
  id: number;
  nombre: string;
  descripcion?: string;
  precio: string;
  categoria: string;
  imagenUrl?: string;
  destacado: boolean;
  disponible: boolean;
}

const vacio = {
  nombre: "",
  descripcion: "",
  precio: "",
  categoria: "fondo",
  imagenUrl: "",
  destacado: false,
  disponible: true,
};

export default function AdminPlatosPage() {
  const { data: session } = useSession();
  const token = session?.user?.apiToken;

  const [platos, setPlatos] = useState<Plato[]>([]);
  const [form, setForm] = useState(vacio);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    if (!token) return;
    setCargando(true);
    try {
      setPlatos(await getPlatosAdmin(token));
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  function editar(plato: Plato) {
    setEditandoId(plato.id);
    setForm({
      nombre: plato.nombre,
      descripcion: plato.descripcion || "",
      precio: String(plato.precio),
      categoria: plato.categoria,
      imagenUrl: plato.imagenUrl || "",
      destacado: plato.destacado,
      disponible: plato.disponible,
    });
  }

  function limpiarForm() {
    setEditandoId(null);
    setForm(vacio);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError("");

    if (!form.nombre || !form.precio) {
      setError("Nombre y precio son obligatorios.");
      return;
    }

    const payload = { ...form, precio: Number(form.precio) };

    try {
      if (editandoId) {
        await actualizarPlato(token, editandoId, payload);
        toast.success(`"${payload.nombre}" actualizado.`);
      } else {
        await crearPlato(token, payload);
        toast.success(`"${payload.nombre}" agregado a la carta.`);
      }
      limpiarForm();
      cargar();
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : "No se pudo guardar el plato.";
      setError(mensaje);
      toast.error(mensaje);
    }
  }

  async function handleEliminar(id: number) {
    if (!token) return;
    if (!confirm("¿Eliminar este plato de la carta?")) return;
    try {
      await eliminarPlato(token, id);
      toast.success("Plato eliminado de la carta.");
      cargar();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo eliminar el plato.");
    }
  }

  if (!token) return null;

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold text-vino-oscuro">Gestión de la Carta</h1>

      <div className="grid gap-6 lg:grid-cols-[1fr,1.3fr]">
        <form onSubmit={handleSubmit} className="card space-y-4 p-6">
          <h3 className="font-display text-lg font-bold text-vino-oscuro">
            {editandoId ? "Editar plato" : "Nuevo plato"}
          </h3>

          {error && <div className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>}

          <div>
            <label className="mb-1 block text-sm font-medium text-vino-oscuro">Nombre *</label>
            <input
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-vino-oscuro">Descripción</label>
            <textarea
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              rows={2}
              className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-vino-oscuro">
              URL de la imagen (Pexels o Unsplash)
            </label>
            <input
              type="url"
              placeholder="https://images.unsplash.com/..."
              value={form.imagenUrl}
              onChange={(e) => setForm({ ...form, imagenUrl: e.target.value })}
              className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-vino-oscuro">Precio (S/) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.precio}
                onChange={(e) => setForm({ ...form, precio: e.target.value })}
                className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-vino-oscuro">Categoría</label>
              <select
                value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
              >
                <option value="entrada">Entrada</option>
                <option value="fondo">Fondo</option>
                <option value="postre">Postre</option>
                <option value="bebida">Bebida</option>
              </select>
            </div>
          </div>

          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm text-vino-oscuro">
              <input
                type="checkbox"
                checked={form.destacado}
                onChange={(e) => setForm({ ...form, destacado: e.target.checked })}
              />
              Destacado
            </label>
            <label className="flex items-center gap-2 text-sm text-vino-oscuro">
              <input
                type="checkbox"
                checked={form.disponible}
                onChange={(e) => setForm({ ...form, disponible: e.target.checked })}
              />
              Disponible
            </label>
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn-primary flex-1">
              {editandoId ? "Actualizar plato" : "Crear plato"}
            </button>
            {editandoId && (
              <button type="button" onClick={limpiarForm} className="btn-secondary">
                Cancelar
              </button>
            )}
          </div>
        </form>

        <div className="card overflow-x-auto p-4">
          {cargando ? (
            <p className="text-sm text-vino-oscuro/60">Cargando platos...</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-vino-oscuro/10 text-vino-oscuro/60">
                  <th className="py-2 pr-2">Nombre</th>
                  <th className="py-2 pr-2">Precio</th>
                  <th className="py-2 pr-2">Categoría</th>
                  <th className="py-2 pr-2">Estado</th>
                  <th className="py-2">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {platos.map((plato) => (
                  <tr key={plato.id} className="border-b border-vino-oscuro/5">
                    <td className="py-2 pr-2 font-semibold text-vino-oscuro">
                      {plato.nombre} {plato.destacado && "⭐"}
                    </td>
                    <td className="py-2 pr-2">S/ {plato.precio}</td>
                    <td className="py-2 pr-2 capitalize">{plato.categoria}</td>
                    <td className="py-2 pr-2">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          plato.disponible ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {plato.disponible ? "Disponible" : "No disponible"}
                      </span>
                    </td>
                    <td className="flex gap-3 py-2">
                      <button onClick={() => editar(plato)} className="font-semibold text-terracota hover:underline">
                        Editar
                      </button>
                      <button onClick={() => handleEliminar(plato.id)} className="font-semibold text-red-600 hover:underline">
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