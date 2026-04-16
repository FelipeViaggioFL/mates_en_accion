import Link from "next/link";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { getGroupBySlug } from "@/lib/groups";
import { getCurrentUser } from "@/lib/identity";
import { getPoopRanking, getRecentLogs } from "./queries";
import { logPoopAction } from "./actions";
import type { RankingEntry } from "./queries";
import type { PoopLogWithProfile } from "@/lib/types";

export const dynamic = "force-dynamic";

const BATHROOMS = [
  "Hirsch planta baja",
  "Hirsch planta alta",
  "Monsegur planta baja",
  "Monsegur planta alta",
  "Sullair planta baja",
  "Sullair primer piso",
  "Sullair segundo piso",
  "Galperin planta baja",
  "Galperin planta alta",
  "Comedor",
  "Baños café",
  "Biblioteca planta baja",
  "Biblioteca planta alta",
] as const;

interface Props {
  params: { slug: string };
}

export default async function RankingBanoPage({ params }: Props) {
  const group = await getGroupBySlug(params.slug);
  if (!group) redirect("/groups");

  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [ranking, recentLogs] = await Promise.all([
    getPoopRanking(group.id),
    getRecentLogs(group.id),
  ]);

  return (
    <div className="space-y-8">
      <header>
        <Link
          href={`/groups/${params.slug}`}
          className="text-xs uppercase tracking-widest text-bunker-muted hover:text-bunker-accent"
        >
          ← {group.name}
        </Link>
        <h1 className="mt-1 text-2xl font-black sm:text-3xl">
          Ranking Baño
        </h1>
        <p className="text-sm text-bunker-muted">
          Registrá cada cago en la facu. El dato que nadie pidió.
        </p>
      </header>

      {/* Log form */}
      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-bunker-muted">
          registrar cago
        </h2>
        <Card>
          <LogForm groupId={group.id} groupSlug={params.slug} />
        </Card>
      </section>

      {/* Ranking */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-bunker-muted">
          ranking
        </h2>
        {ranking.length === 0 ? (
          <p className="rounded-md border border-dashed border-bunker-border bg-bunker-panel/40 p-6 text-center text-sm text-bunker-muted">
            Todavía nadie registró nada. Sé el primero.
          </p>
        ) : (
          <Card className="p-0 overflow-hidden">
            <ul className="divide-y divide-bunker-border">
              {ranking.map((entry, i) => (
                <RankingRow key={entry.user_id} entry={entry} position={i + 1} />
              ))}
            </ul>
          </Card>
        )}
      </section>

      {/* Recent logs */}
      {recentLogs.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-bunker-muted">
            últimos registros
          </h2>
          <ul className="space-y-2">
            {recentLogs.map((log) => (
              <LogEntry key={log.id} log={log} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

// ---- log form (client component for "otro" toggle) -----------------------

function LogForm({ groupId, groupSlug }: { groupId: string; groupSlug: string }) {
  return (
    <form action={logPoopAction} className="space-y-4">
      <input type="hidden" name="group_id" value={groupId} />
      <input type="hidden" name="group_slug" value={groupSlug} />

      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold uppercase tracking-wide text-bunker-muted">
          ¿Dónde fue?
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {BATHROOMS.map((b) => (
            <label
              key={b}
              className="flex cursor-pointer items-center gap-2 rounded-md border border-bunker-border bg-bunker-bg/40 px-3 py-2 text-xs has-[:checked]:border-bunker-accent has-[:checked]:text-bunker-accent"
            >
              <input
                type="radio"
                name="bathroom"
                value={b}
                required
                className="accent-bunker-accent"
              />
              {b}
            </label>
          ))}
          <label className="flex cursor-pointer items-center gap-2 rounded-md border border-bunker-border bg-bunker-bg/40 px-3 py-2 text-xs has-[:checked]:border-bunker-accentAlt has-[:checked]:text-bunker-accentAlt">
            <input
              type="radio"
              name="bathroom"
              value="otro"
              className="accent-bunker-accentAlt"
            />
            Otro...
          </label>
        </div>
      </fieldset>

      <div>
        <label htmlFor="custom_bathroom" className="block space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-bunker-muted">
            Baño personalizado (si elegiste &quot;Otro&quot;)
          </span>
          <input
            id="custom_bathroom"
            name="custom_bathroom"
            maxLength={100}
            placeholder="Describí dónde fue"
            className="w-full rounded-md border border-bunker-border bg-bunker-panel px-3 py-2 text-sm text-bunker-text placeholder:text-bunker-muted focus:border-bunker-accent focus:outline-none focus:ring-1 focus:ring-bunker-accent"
          />
        </label>
      </div>

      <Textarea
        name="comment"
        label="Comentario"
        maxLength={300}
        placeholder="Relato épico opcional..."
      />

      <Button type="submit">registrar</Button>
    </form>
  );
}

// ---- ranking row ---------------------------------------------------------

function RankingRow({ entry, position }: { entry: RankingEntry; position: number }) {
  const medal =
    position === 1 ? "🥇" : position === 2 ? "🥈" : position === 3 ? "🥉" : null;

  return (
    <li className="flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="w-8 text-center text-sm font-black text-bunker-muted">
          {medal ?? `#${position}`}
        </span>
        <span className="text-sm font-semibold">{entry.display_name}</span>
      </div>
      <span className="rounded-full bg-bunker-accent/10 px-3 py-1 text-xs font-bold text-bunker-accent">
        {entry.count} {entry.count === 1 ? "cago" : "cagos"}
      </span>
    </li>
  );
}

// ---- log entry -----------------------------------------------------------

function LogEntry({ log }: { log: PoopLogWithProfile }) {
  const bathroomLabel =
    log.bathroom === "otro" && log.custom_bathroom
      ? log.custom_bathroom
      : log.bathroom;

  const date = new Date(log.created_at);
  const timeStr = date.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <Card className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">{log.display_name}</span>
        <span className="text-[10px] text-bunker-muted">{timeStr}</span>
      </div>
      <p className="text-xs text-bunker-muted">
        📍 {bathroomLabel}
      </p>
      {log.comment && (
        <p className="text-xs italic text-bunker-text/80">
          &ldquo;{log.comment}&rdquo;
        </p>
      )}
    </Card>
  );
}
