"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { getUsuarios, actualizarUsuario, eliminarUsuario } from "@/lib/api";

interface Usuario {
  id: number;
  nombre: string;
  email: string;
  telefono?: string;
  rol: string;
  activo: boolean;
  createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function crearUsuarioAdmin(token: string, usuario: Record<string, unknown>) {
  const res = await fetch(`${API_URL}/api/usuarios`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(usuario),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.mensaje || "No se pudo crear el usuario.");
  return data;
}

const vacio = { nombre: "", email: "", password: "", rol: "operador" };

export default function AdminUsuariosPage() {
  const { data: session } = useSession();
  const token = session?.user?.apiToken;

  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [form, setForm] = useState(vacio);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    if (!token) return;
    setCargando(true);
    try {
      setUsuarios(await getUsuarios(token));
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function handleCrear(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError("");

    if (!form.nombre || !form.email || !form.password) {
      setError("Nombre, email y contraseña son obligatorios.");
      return;
    }

    try {
      await crearUsuarioAdmin(token, form);
      toast.success(`Usuario "${form.nombre}" creado (${form.rol}).`);
      setForm(vacio);
      cargar();
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : "No se pudo crear el usuario.";
      setError(mensaje);
      toast.error(mensaje);
    }
  }

  async function handleToggleActivo(usuario: Usuario) {
    if (!token) return;
    try {
      await actualizarUsuario(token, usuario.id, { activo: !usuario.activo });
      toast.success(`${usuario.nombre} ${!usuario.activo ? "activado" : "desactivado"}.`);
      cargar();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo actualizar el usuario.");
    }
  }

  async function handleEliminar(id: number) {
    if (!token) return;
    if (!confirm("¿Eliminar este usuario? Esta acción no se puede deshacer.")) return;
    try {
      await eliminarUsuario(token, id);
      toast.success("Usuario eliminado.");
      cargar();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo eliminar el usuario.");
    }
  }

  if (!token) return null;

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold text-vino-oscuro">Gestión de Usuarios</h1>

      <div className="grid gap-6 lg:grid-cols-[1fr,1.4fr]">
        <form onSubmit={handleCrear} className="card space-y-4 p-6">
          <h3 className="font-display text-lg font-bold text-vino-oscuro">Nuevo operador/administrador</h3>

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
            <label className="mb-1 block text-sm font-medium text-vino-oscuro">Correo *</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-vino-oscuro">Contraseña *</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-vino-oscuro">Rol</label>
            <select
              value={form.rol}
              onChange={(e) => setForm({ ...form, rol: e.target.value })}
              className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
            >
              <option value="operador">Operador</option>
              <option value="administrador">Administrador</option>
            </select>
          </div>

          <button type="submit" className="btn-primary w-full">
            Crear usuario
          </button>
        </form>

        <div className="card overflow-x-auto p-4">
          {cargando ? (
            <p className="text-sm text-vino-oscuro/60">Cargando usuarios...</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-vino-oscuro/10 text-vino-oscuro/60">
                  <th className="py-2 pr-2">Nombre</th>
                  <th className="py-2 pr-2">Correo</th>
                  <th className="py-2 pr-2">Rol</th>
                  <th className="py-2 pr-2">Estado</th>
                  <th className="py-2">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((usuario) => (
                  <tr key={usuario.id} className="border-b border-vino-oscuro/5">
                    <td className="py-2 pr-2 font-semibold text-vino-oscuro">{usuario.nombre}</td>
                    <td className="py-2 pr-2">{usuario.email}</td>
                    <td className="py-2 pr-2 capitalize">{usuario.rol}</td>
                    <td className="py-2 pr-2">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          usuario.activo ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {usuario.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="flex gap-3 py-2">
                      <button
                        onClick={() => handleToggleActivo(usuario)}
                        className="font-semibold text-terracota hover:underline"
                      >
                        {usuario.activo ? "Desactivar" : "Activar"}
                      </button>
                      <button
                        onClick={() => handleEliminar(usuario.id)}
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