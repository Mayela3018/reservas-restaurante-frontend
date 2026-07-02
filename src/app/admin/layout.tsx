"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

const enlacesBase = [
  { href: "/admin", label: "Dashboard", icono: "📊" },
  { href: "/admin/reservas", label: "Reservas", icono: "📅" },
  { href: "/admin/mesas", label: "Mesas", icono: "🍽️", soloAdmin: true },
  { href: "/admin/platos", label: "Carta", icono: "📖", soloAdmin: true },
  { href: "/admin/usuarios", label: "Usuarios", icono: "👥", soloAdmin: true },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const rol = session?.user?.rol;
  const esStaff = rol === "operador" || rol === "administrador";
  const esAdmin = rol === "administrador";

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/admin/reservas");
      return;
    }
    if (status === "authenticated" && !esStaff) {
      router.push("/");
    }
  }, [status, esStaff, router]);

  if (status === "loading" || !esStaff) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-vino-oscuro/60">Verificando acceso...</p>
      </div>
    );
  }

  const enlaces = enlacesBase.filter((e) => !e.soloAdmin || esAdmin);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:px-8">
      {/* Sidebar */}
      <aside className="card h-fit w-full shrink-0 p-4 md:w-56">
        <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wide text-vino-oscuro/50">
          Panel {esAdmin ? "Administrador" : "Operador"}
        </p>
        <nav className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
          {enlaces.map((enlace) => (
            <Link
              key={enlace.href}
              href={enlace.href}
              className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                pathname === enlace.href
                  ? "bg-terracota text-white"
                  : "text-vino-oscuro hover:bg-vino-oscuro/5"
              }`}
            >
              <span>{enlace.icono}</span>
              {enlace.label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Contenido */}
      <div className="flex-1">{children}</div>
    </div>
  );
}