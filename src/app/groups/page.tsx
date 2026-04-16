import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getCurrentUser } from "@/lib/identity";
import { getUserGroups } from "@/lib/groups";
import { createGroupAction, joinGroupAction } from "@/app/actions/groups";
import type { GroupRow } from "@/lib/groups";

export const dynamic = "force-dynamic";

export default async function GroupsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const groups = await getUserGroups(user.id);

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bunker-accent">
          tus bunkers
        </p>
        <h1 className="text-3xl font-black leading-tight sm:text-4xl">
          Hola, <span className="text-bunker-accent">{user.displayName}</span>.
        </h1>
        <p className="max-w-xl text-sm text-bunker-muted">
          Elegí un bunker o unite a uno nuevo con un código de invitación.
        </p>
      </section>

      {groups.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-bunker-muted">
            tus grupos
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {groups.map((g) => (
              <li key={g.id}>
                <GroupTile group={g} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <section>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-bunker-muted">
            crear bunker
          </h2>
          <Card>
            <form action={createGroupAction} className="space-y-3">
              <Input
                name="name"
                label="Nombre del grupo"
                required
                maxLength={60}
                placeholder="Los Ingenieros"
              />
              <Button type="submit">crear grupo</Button>
            </form>
          </Card>
        </section>

        <section>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-bunker-muted">
            unirse con código
          </h2>
          <Card>
            <form action={joinGroupAction} className="space-y-3">
              <Input
                name="invite_code"
                label="Código de invitación"
                required
                maxLength={20}
                placeholder="abc12345"
              />
              <Button type="submit" variant="secondary">
                unirse
              </Button>
            </form>
          </Card>
        </section>
      </div>

      {groups.length === 0 && (
        <p className="rounded-md border border-dashed border-bunker-border bg-bunker-panel/40 p-6 text-center text-sm text-bunker-muted">
          Todavía no estás en ningún grupo. Creá uno o pedile el código a tus amigos.
        </p>
      )}
    </div>
  );
}

function GroupTile({ group }: { group: GroupRow }) {
  return (
    <Link href={`/groups/${group.slug}`}>
      <Card className="group h-full transition hover:border-bunker-accent hover:shadow-[0_0_24px_-12px_theme(colors.bunker.accent)]">
        <div className="space-y-1">
          <h3 className="text-lg font-bold">{group.name}</h3>
          <p className="text-xs text-bunker-muted">/{group.slug}</p>
        </div>
      </Card>
    </Link>
  );
}
