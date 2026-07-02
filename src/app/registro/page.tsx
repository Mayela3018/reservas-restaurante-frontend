"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { registro as registroApi } from "@/lib/api";

export default function RegistroPage() {
  const router = useRouter();

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [password, setPassword] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirmar) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setCargando(true);
    try {
      await registroApi(nombre, email, password, telefono || undefined);

      // Inicia sesión automáticamente después de registrarse
      const res = await signIn("credentials", { email, password, redirect: false });

      if (res?.error) {
        // La cuenta se creó, pero por algún motivo no pudo loguearse automáticamente
        router.push("/login");
        return;
      }

      router.push("/reservas");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la cuenta.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-16">
      <div className="card w-full p-8">
        <h1 className="mb-1 font-display text-2xl font-bold text-vino-oscuro">Crear cuenta</h1>
        <p className="mb-6 text-sm text-vino-oscuro/70">
          Regístrate para reservar tu mesa en Sabor Criollo.
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-vino-oscuro">Nombre completo</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-vino-oscuro">Correo electrónico</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-vino-oscuro">Teléfono (opcional)</label>
            <input
              type="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-vino-oscuro">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-vino-oscuro">Confirmar contraseña</label>
            <input
              type="password"
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              className="w-full rounded-lg border border-vino-oscuro/20 px-3 py-2 focus:border-terracota focus:outline-none"
              required
            />
          </div>

          <button type="submit" disabled={cargando} className="btn-primary w-full disabled:opacity-60">
            {cargando ? "Creando cuenta..." : "Crear cuenta"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-vino-oscuro/70">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-semibold text-terracota hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}