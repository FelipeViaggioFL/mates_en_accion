// Central registry of feature modules.
//
// Adding a new module is a three-step process:
//   1. Create a new folder under `src/app/<slug>/` with your pages.
//   2. Add any tables you need to `supabase/schema.sql`.
//   3. Append an entry below so it appears on the home screen.
//
// That's it — the home page reads from this list.

export interface ModuleEntry {
  slug: string;
  title: string;
  tagline: string;
  emoji: string;
  status: "live" | "soon";
}

export const MODULES: ModuleEntry[] = [
  {
    slug: "juntadas",
    title: "Juntadas",
    tagline:
      "Quién fue, quién faltó, y si la excusa zafa o no. Votación popular incluida.",
    emoji: "🍻",
    status: "live",
  },
  {
    slug: "ranking-bano",
    title: "Ranking Baño",
    tagline: "Quién cagó más veces en la facu. El dato que nadie pidió.",
    emoji: "🚽",
    status: "live",
  },
  {
    slug: "caldeo",
    title: "Ranking Caldeo",
    tagline: "El medidor oficial de levante del grupo.",
    emoji: "🔥",
    status: "soon",
  },
  {
    slug: "boliche",
    title: "Efectividad Boliche",
    tagline: "Salidas vs. resultados. La ciencia del after.",
    emoji: "🪩",
    status: "soon",
  },
];
