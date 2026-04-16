import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { getGroupBySlug, getGroupMembers } from "@/lib/groups";
import { MODULES } from "@/modules/registry";
import { redirect } from "next/navigation";
import type { GroupMemberWithProfile } from "@/lib/groups";

export const dynamic = "force-dynamic";

interface Props {
  params: { slug: string };
}

export default async function GroupHomePage({ params }: Props) {
  const group = await getGroupBySlug(params.slug);
  if (!group) redirect("/groups");

  const members = await getGroupMembers(group.id);

  return (
    <div className="space-y-8">
      <header>
        <Link
          href="/groups"
          className="text-xs uppercase tracking-widest text-bunker-muted hover:text-bunker-accent"
        >
          ← mis bunkers
        </Link>
        <h1 className="mt-1 text-2xl font-black sm:text-3xl">{group.name}</h1>
        <p className="text-sm text-bunker-muted">
          Código de invitación:{" "}
          <span className="font-mono font-bold text-bunker-accent">
            {group.invite_code}
          </span>
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-bunker-muted">
          módulos
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {MODULES.map((mod) => (
            <li key={mod.slug}>
              <ModuleTile mod={mod} groupSlug={params.slug} />
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-bunker-muted">
          miembros · {members.length}
        </h2>
        <Card>
          <ul className="divide-y divide-bunker-border">
            {members.map((m) => (
              <MemberRow key={m.id} member={m} />
            ))}
          </ul>
        </Card>
      </section>
    </div>
  );
}

function ModuleTile({
  mod,
  groupSlug,
}: {
  mod: (typeof MODULES)[number];
  groupSlug: string;
}) {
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

  return isLive ? (
    <Link href={`/groups/${groupSlug}/${mod.slug}`}>{content}</Link>
  ) : (
    content
  );
}

function MemberRow({ member }: { member: GroupMemberWithProfile }) {
  const name =
    member.display_name ?? member.profiles?.display_name ?? "anon";
  const isAdmin = member.role === "admin";

  return (
    <li className="flex items-center justify-between py-2">
      <span className="text-sm font-semibold">{name}</span>
      {isAdmin && (
        <span className="rounded-full bg-bunker-accent/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-bunker-accent">
          admin
        </span>
      )}
    </li>
  );
}
