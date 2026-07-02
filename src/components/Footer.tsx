import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-vino-oscuro text-white/80">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3 md:px-8">
        <div>
          <h3 className="font-display text-xl font-bold text-ambar">Sabor Criollo</h3>
          <p className="mt-2 text-sm">
            Cocina peruana tradicional en un ambiente cálido y acogedor. Reserva tu mesa y vive la experiencia.
          </p>
        </div>

        <div>
          <h4 className="mb-2 font-semibold text-white">Enlaces</h4>
          <ul className="space-y-1 text-sm">
            <li><Link href="/" className="hover:text-ambar">Inicio</Link></li>
            <li><Link href="/carta" className="hover:text-ambar">Carta</Link></li>
            <li><Link href="/reservas" className="hover:text-ambar">Reservas</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-2 font-semibold text-white">Contacto</h4>
          <ul className="space-y-1 text-sm">
            <li>Av. Principal 123, Lima, Perú</li>
            <li>+51 987 654 321</li>
            <li>contacto@saborcriollo.com</li>
            <li>Lun - Dom: 12:00 pm - 11:00 pm</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">
        © {new Date().getFullYear()} Sabor Criollo. Todos los derechos reservados.
      </div>
    </footer>
  );
}