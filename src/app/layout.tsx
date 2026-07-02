import type { Metadata } from "next";
import { Playfair_Display, Nunito_Sans } from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Toaster } from "react-hot-toast";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

const nunito = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://reservas-restaurante-frontend-liard.vercel.app"),
  title: {
    default: "Sabor Criollo | Reservas de Restaurante",
    template: "%s | Sabor Criollo",
  },
  description:
    "Reserva tu mesa en Sabor Criollo, disfruta de la mejor comida peruana en un ambiente acogedor. Reservas en línea rápidas y sencillas.",
  keywords: ["restaurante", "reservas", "comida peruana", "carta", "mesas"],
  openGraph: {
    title: "Sabor Criollo | Reservas de Restaurante",
    description: "Reserva tu mesa en línea y disfruta de la mejor comida peruana.",
    type: "website",
    locale: "es_PE",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${playfair.variable} ${nunito.variable} font-body antialiased`}>
        <AuthProvider>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: "#662036",
                color: "#fff",
                fontWeight: 500,
                borderRadius: "0.75rem",
              },
              success: {
                iconTheme: { primary: "#ffae55", secondary: "#662036" },
              },
              error: {
                style: { background: "#b54844" },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}