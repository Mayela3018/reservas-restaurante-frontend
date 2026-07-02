import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reservas",
  description:
    "Reserva tu mesa en Sabor Criollo en línea: elige fecha, hora, número de personas y la mesa perfecta para tu ocasión.",
  robots: {
    index: true,
    follow: true,
  },
};

export default function ReservasLayout({ children }: { children: React.ReactNode }) {
  return children;
}