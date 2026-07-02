import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getPlatos } from "@/lib/api";

export const metadata: Metadata = {
  title: "Inicio",
  description:
    "Bienvenido a Sabor Criollo. Descubre nuestra carta de comida peruana tradicional y reserva tu mesa en línea.",
};

interface Plato {
  id: number;
  nombre: string;
  descripcion: string;
  precio: string;
  categoria: string;
  destacado: boolean;
    imagenUrl?: string;

  
}

async function getDestacados(): Promise<Plato[]> {
  try {
    const platos: Plato[] = await getPlatos();
    return platos.filter((p) => p.destacado).slice(0, 3);
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const destacados = await getDestacados();

  return (
    <div>

      {/* HERO */}
      <section className="relative overflow-hidden text-white">
        <Image
          src="https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg"
          alt="Ambiente de Sabor Criollo"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-vino-oscuro/95 via-vino-medio/90 to-terracota/80" />

        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 py-20 text-center md:px-8 md:py-28">
          <span className="rounded-full bg-white/10 px-4 py-1 text-sm font-medium tracking-wide text-ambar">
            Cocina peruana tradicional
          </span>
          <h1 className="font-display text-4xl font-bold leading-tight md:text-6xl">
            Sabores que cuentan <span className="text-ambar">historias</span>
          </h1>
          <p className="max-w-2xl text-lg text-white/90">
            En Sabor Criollo fusionamos recetas tradicionales peruanas con un ambiente cálido y acogedor.
            Reserva tu mesa y vive una experiencia inolvidable.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/reservas" className="btn-primary">
              Reservar una mesa
            </Link>
            <Link
              href="/carta"
              className="rounded-lg border-2 border-white px-6 py-2.5 font-semibold text-white transition-colors hover:bg-white hover:text-vino-oscuro"
            >
              Ver la carta
            </Link>
          </div>
        </div>

        <svg
          className="absolute -bottom-1 left-0 w-full text-[#fff8f3]"
          viewBox="0 0 1440 100"
          fill="currentColor"
        >
          <path d="M0,64 C240,120 480,0 720,32 C960,64 1200,120 1440,64 L1440,100 L0,100 Z" />
        </svg>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 md:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              titulo: "Ingredientes frescos",
              texto: "Seleccionamos productos locales de la mejor calidad cada día.",
              icono: "🌿",
            },
            {
              titulo: "Ambiente acogedor",
              texto: "Espacios interiores, terraza y zonas privadas para cada ocasión.",
              icono: "🕯️",
            },
            {
              titulo: "Reserva en línea",
              texto: "Elige tu mesa, fecha y hora en segundos, sin llamadas ni esperas.",
              icono: "📅",
            },
          ].map((item) => (
            <div key={item.titulo} className="card p-6 text-center">
              <div className="mb-3 text-4xl">{item.icono}</div>
              <h3 className="mb-2 font-display text-xl font-bold text-vino-oscuro">{item.titulo}</h3>
              <p className="text-sm text-vino-oscuro/70">{item.texto}</p>
            </div>
          ))}
        </div>
      </section>

      {destacados.length > 0 && (
        <section className="bg-white py-16">
          <div className="mx-auto max-w-6xl px-4 md:px-8">
            <div className="mb-10 text-center">
              <h2 className="font-display text-3xl font-bold text-vino-oscuro md:text-4xl">
                Platos destacados
              </h2>
              <p className="mt-2 text-vino-oscuro/70">Los favoritos de nuestros comensales</p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {destacados.map((plato) => (
               <div key={plato.id} className="card overflow-hidden">
                  <div className="relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br from-ambar to-naranja text-5xl">
                    {plato.imagenUrl ? (
                      <Image
                        src={plato.imagenUrl}
                        alt={plato.nombre}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    ) : (
                      "🍽️"
                    )}
                  </div>



                  <div className="p-5">
                    <div className="mb-1 flex items-center justify-between">
                      <h3 className="font-display text-lg font-bold text-vino-oscuro">{plato.nombre}</h3>
                      <span className="font-semibold text-terracota">S/ {plato.precio}</span>
                    </div>
                    <p className="text-sm text-vino-oscuro/70">{plato.descripcion}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 text-center">
              <Link href="/carta" className="btn-secondary">
                Ver la carta completa
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="bg-[#fff8f3] py-16">
        <div className="mx-auto max-w-3xl px-4 text-center md:px-8">
          <h2 className="font-display text-3xl font-bold text-vino-oscuro md:text-4xl">
            ¿Listo para vivir la experiencia?
          </h2>
          <p className="mt-3 text-vino-oscuro/70">
            Reserva tu mesa en menos de un minuto y asegura tu lugar en Sabor Criollo.
          </p>
          <Link href="/reservas" className="btn-primary mt-6 inline-block">
            Reservar ahora
          </Link>
        </div>
      </section>
    </div>
  );
}