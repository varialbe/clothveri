import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Varialbe Auth",
  description: "KI-Authentifizierung fuer Fashion-Reselling"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
