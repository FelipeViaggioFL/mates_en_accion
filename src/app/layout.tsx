import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import "./globals.css";
import { UserMenu } from "@/components/UserMenu";

export const metadata: Metadata = {
  title: "El Bunker",
  description:
    "Lab de tracking para un grupo de amigos de ingeniería. Juntadas, rankings, caos.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0b0f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bunker-grain min-h-screen">
        <header className="sticky top-0 z-10 border-b border-bunker-border bg-bunker-bg/80 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
            <Link href="/groups" className="flex items-center gap-2 font-black uppercase tracking-tight">
              <span className="inline-block h-3 w-3 rounded-full bg-bunker-accent shadow-[0_0_12px_theme(colors.bunker.accent)]" />
              <span className="text-lg">El Bunker</span>
            </Link>
            <Suspense fallback={null}>
              <UserMenu />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-3xl px-4 py-10 text-center text-xs text-bunker-muted">
          Fase laboratorio · construido con fuego por y para el grupo
        </footer>
      </body>
    </html>
  );
}
