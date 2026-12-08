import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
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
  title: {
    default: "Voltio",
    template: "%s · Voltio",
  },
  description:
    "Simuladores y apuntes de Electrotecnia II (UTN FRBA): transitorios, Laplace, Bode, cuadripolos y componentes simétricas.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <header className="border-b border-border">
          <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-1 px-4 py-3 text-sm">
            <Link href="/" className="font-semibold">
              Voltio
            </Link>
            <Link href="/notes" className="text-muted hover:text-foreground">
              Apuntes
            </Link>
            <Link
              href="/simulators"
              className="text-muted hover:text-foreground"
            >
              Simuladores
            </Link>
            <Link href="/labs" className="text-muted hover:text-foreground">
              Labs
            </Link>
            <Link href="/exams" className="text-muted hover:text-foreground">
              Exámenes
            </Link>
          </nav>
        </header>
        <div className="flex-1">{children}</div>
        <Analytics />
      </body>
    </html>
  );
}
