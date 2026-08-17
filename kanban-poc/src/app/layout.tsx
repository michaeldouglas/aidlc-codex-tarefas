import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Quadro de Oficina — Kanban POC",
  description: "POC local para movimentação visual de cards em um quadro Kanban.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
