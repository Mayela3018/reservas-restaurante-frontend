"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";

const enlacesPublicos = [
  { href: "/", label: "Inicio" },
  { href: "/carta", label: "Carta" },
  { href: "/reservas", label: "Reservas" },
];

export default function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const esStaff = session?.user?.rol === "operador" || session?.user?.rol === "administrador";
  const esAdmin = session?.user?.rol === "administrador";

  return (
    <header className="sticky top-0 z-50 bg-vino-oscuro shadow-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-8">
        <Link href="/" className="font-display text-2xl font-bold text-ambar">
          Sabor Criollo
        </Link>

        {/* Menú desktop */}
        <div className="hidden items-center gap-6 md:flex">
          {enlacesPublicos.map((enlace) => (
            <Link
              key={enlace.href}
              href={enlace.href}
              className={`font-medium transition-colors hover:text-ambar ${
                pathname === enlace.href ? "text-ambar" : "text-white"
              }`}
            >
              {enlace.label}
            </Link>
          ))}

          {esStaff && (
            <Link
              href="/admin/reservas"
              className={`font-medium transition-colors hover:text-ambar ${
                pathname?.startsWith("/admin") ? "text-ambar" : "text-white"
              }`}
            >
              Panel
            </Link>
          )}

          {status === "authenticated" ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-white/80">Hola, {session.user.name?.split(" ")[0]}</span>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="rounded-lg bg-terracota px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-naranja"
              >
                Cerrar sesión
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-terracota px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-naranja"
            >
              Iniciar sesión
            </Link>
          )}
        </div>

        {/* Botón menú móvil */}
        <button
          className="text-white md:hidden"
          onClick={() => setMenuAbierto(!menuAbierto)}
          aria-label="Abrir menú"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {menuAbierto ? (
              <path d="M6 6L18 18M6 18L18 6" strokeLinecap="round" />
            ) : (
              <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </nav>

      {/* Menú móvil desplegable */}
      {menuAbierto && (
        <div className="flex flex-col gap-1 bg-vino-medio px-4 pb-4 md:hidden">
          {enlacesPublicos.map((enlace) => (
            <Link
              key={enlace.href}
              href={enlace.href}
              onClick={() => setMenuAbierto(false)}
              className="rounded-lg px-3 py-2 font-medium text-white hover:bg-vino-oscuro"
            >
              {enlace.label}
            </Link>
          ))}

          {esStaff && (
            <Link
              href="/admin/reservas"
              onClick={() => setMenuAbierto(false)}
              className="rounded-lg px-3 py-2 font-medium text-white hover:bg-vino-oscuro"
            >
              Panel {esAdmin ? "Admin" : "Operador"}
            </Link>
          )}

          {status === "authenticated" ? (
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="mt-2 rounded-lg bg-terracota px-3 py-2 text-left font-semibold text-white"
            >
              Cerrar sesión
            </button>
          ) : (
            <Link
              href="/login"
              onClick={() => setMenuAbierto(false)}
              className="mt-2 rounded-lg bg-terracota px-3 py-2 font-semibold text-white"
            >
              Iniciar sesión
            </Link>
          )}
        </div>
      )}
    </header>
  );
}