import Link from "next/link";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { getGroupBySlug } from "@/lib/groups";
import { listHangouts } from "./queries";
import { createHangoutAction } from "./actions";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

interface Props {
  params: { slug: string };
}

export default async function JuntadasPage({ params }: Props) {
  const group = await getGroupBySlug(params.slug);
  if (!group) redirect("/groups");

  const hangouts = await listHangouts(group.id);

  return (
    <div className="space-y-8">
      <header className="flex items-end justify-between gap-4">
        <div>
          <Link
            href={`/groups/${params.slug}`}
            className="text-xs uppercase tracking-widest text-bunker-muted hover:text-bunker-accent"
          >
            ← {group.name}
          </Link>
          <h1 className="mt-1 text-2xl font-black sm:text-3xl">
            Juntadas
          </h1>
          <p className="text-sm text-bunker-muted">
            Registrá las juntadas, marcá asistencia y votá si la excusa zafa.
          </p>
        </div>
      </header>

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-bunker-muted">
          nueva juntada
        </h2>
        <Card>
          <form action={createHangoutAction} className="grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="group_id" value={group.id} />
            <input type="hidden" name="group_slug" value={params.slug} />
            <Input
              name="name"
              label="Nombre"
              required
              maxLength={120}
              placeholder="Asado del viernes"
            />
            <Input name="date" label="Fecha" type="date" required />
            <Input
              name="location"
              label="Lugar"
              maxLength={120}
              placeholder="Casa de Fede"
            />
            <div className="sm:col-span-2">
              <Textarea
                name="description"
                label="Descripción"
                maxLength={500}
                placeholder="Traigan algo, no vengan con las manos vacías."
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit">crear juntada</Button>
            </div>
          </form>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-bunker-muted">
          historial
        </h2>
        {hangouts.length === 0 ? (
          <p className="rounded-md border border-dashed border-bunker-border bg-bunker-panel/40 p-6 text-center text-sm text-bunker-muted">
            Todavía no hay juntadas. Creá la primera arriba.
          </p>
        ) : (
          <ul className="space-y-2">
            {hangouts.map((h) => (
              <li key={h.id}>
                <Link href={`/groups/${params.slug}/juntadas/${h.id}`}>
                  <Card className="transition hover:border-bunker-accent">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-base font-bold">{h.name}</p>
                        <p className="text-xs capitalize text-bunker-muted">
                          {formatDate(h.date)}
                          {h.location ? ` · ${h.location}` : ""}
                        </p>
                      </div>
                      <span className="text-bunker-muted">→</span>
                    </div>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
