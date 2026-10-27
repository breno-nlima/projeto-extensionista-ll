import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Obras Sociais Monsenhor Romeu da Fonte | Paróquia da Torre",
  description:
    "Portal Oficial das Obras Sociais Monsenhor Romeu da Fonte. Conheça nossos projetos sociais, atendimento à saúde, educação comunitária e canais de apoio e doação no Recife - PE.",
  keywords: [
    "Obras Sociais Padre Romeu",
    "Monsenhor Romeu da Fonte",
    "Paróquia da Torre Recife",
    "Ambulatório Santa Luzia",
    "Meu Renascer",
    "Projetos Sociais Recife",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
