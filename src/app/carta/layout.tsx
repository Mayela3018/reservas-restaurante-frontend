import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Carta",
  description:
    "Explora la carta de Sabor Criollo: entradas, fondos, postres y bebidas de la tradición peruana, preparados con ingredientes frescos cada día.",
  openGraph: {
    title: "Carta | Sabor Criollo",
    description: "Descubre nuestros platos tradicionales peruanos, con precios y categorías.",
    type: "website",
  },
};

export default function CartaLayout({ children }: { children: React.ReactNode }) {
  return children;
}