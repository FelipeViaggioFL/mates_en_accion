import Link from "next/link";
import { MODULES } from "@/modules/registry";
import { Card } from "@/components/ui/Card";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bunker-accent">
          fase laboratorio
        </p>
        <h1 className="text-3xl font-black leading-tight sm:text-4xl">
          Bienvenidos al <span className="text-bunker-accent">Bunker</span>.
        </h1>
        <p className="max-w-xl text-sm text-bunker-muted">
          El tracker oficial del grupo. Cada módulo mide una cosa. Cualquiera puede
          proponer uno nuevo y alguien lo codea. Sin reglas, sin login, solo nombres
          y fuego.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-bunker-muted">
          módulos
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {MODULES.map((mod) => (
            <li key={mod.slug}>
              <ModuleTile mod={mod} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ModuleTile({ mod }: { mod: (typeof MODULES)[number] }) {
  const isLive = mod.status === "live";
  const content = (
    <Card
      className={`group h-full transition ${
        isLive
          ? "hover:border-bunker-accent hover:shadow-[0_0_24px_-12px_theme(colors.bunker.accent)]"
          : "opacity-60"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-lg font-bold">
            <span className="mr-2">{mod.emoji}</span>
            {mod.title}
          </h3>
          <p className="text-sm text-bunker-muted">{mod.tagline}</p>
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
            isLive
              ? "bg-bunker-accent text-black"
              : "border border-bunker-border text-bunker-muted"
          }`}
        >
          {isLive ? "live" : "soon"}
        </span>
      </div>
    </Card>
  );

  return isLive ? <Link href={`/${mod.slug}`}>{content}</Link> : content;
}
