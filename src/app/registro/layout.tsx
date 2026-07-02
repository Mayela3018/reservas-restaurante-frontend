import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Crea tu cuenta gratis en Sabor Criollo y empieza a reservar tu mesa en línea en segundos.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function RegistroLayout({ children }: { children: React.ReactNode }) {
  return children;
}