import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { getCurrentMemberName } from "@/lib/identity";
import { formatDate } from "@/lib/format";
import { getHangoutDetail } from "../queries";
import { upsertAttendanceAction, voteExcuseAction } from "../actions";
import type { AttendanceRow, ExcuseVoteRow } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Props {
  params: { id: string };
}

export default async function HangoutDetailPage({ params }: Props) {
  const detail = await getHangoutDetail(params.id);
  if (!detail) notFound();

  const { hangout, attendance, votesByAttendance } = detail;
  const me = getCurrentMemberName();

  const went = attendance.filter((a) => a.attended);
  const missed = attendance.filter((a) => !a.attended);
  const myRow = me
    ? attendance.find((a) => a.member_name.toLowerCase() === me.toLowerCase())
    : undefined;

  return (
    <div className="space-y-8">
      <header>
        <Link
          href="/juntadas"
          className="text-xs uppercase tracking-widest text-bunker-muted hover:text-bunker-accent"
        >
          ← juntadas
        </Link>
        <h1 className="mt-1 text-2xl font-black sm:text-3xl">{hangout.name}</h1>
        <p className="text-sm capitalize text-bunker-muted">
          {formatDate(hangout.date)}
          {hangout.location ? ` · ${hangout.location}` : ""}
        </p>
        {hangout.description && (
          <p className="mt-3 whitespace-pre-wrap text-sm text-bunker-text/90">
            {hangout.description}
          </p>
        )}
      </header>

      <MyAttendanceForm
        hangoutId={hangout.id}
        memberName={me}
        existing={myRow ?? null}
      />

      <section className="grid gap-4 sm:grid-cols-2">
        <AttendanceColumn
          title="Fueron"
          accent="ok"
          rows={went}
          emptyLabel="Nadie (todavía)"
          renderItem={(row) => (
            <li
              key={row.id}
              className="flex items-center justify-between rounded-md border border-bunker-border bg-bunker-bg/40 px-3 py-2"
            >
              <span className="text-sm font-semibold">{row.member_name}</span>
              <span className="text-xs text-bunker-ok">✓ presente</span>
            </li>
          )}
        />
        <AttendanceColumn
          title="Faltaron"
          accent="bad"
          rows={missed}
          emptyLabel="Nadie faltó. Milagro."
          renderItem={(row) => (
            <MissedRow
              key={row.id}
              row={row}
              hangoutId={hangout.id}
              votes={votesByAttendance[row.id] ?? []}
              currentMember={me}
            />
          )}
        />
      </section>
    </div>
  );
}

// ---- my attendance form ---------------------------------------------------

function MyAttendanceForm({
  hangoutId,
  memberName,
  existing,
}: {
  hangoutId: string;
  memberName: string | null;
  existing: AttendanceRow | null;
}) {
  return (
    <Card>
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-bunker-muted">
        tu estado
      </h2>
      <form action={upsertAttendanceAction} className="space-y-3">
        <input type="hidden" name="hangout_id" value={hangoutId} />

        {!memberName && (
          <Input
            name="member_name"
            label="Tu nombre"
            required
            maxLength={40}
            placeholder="cómo te llamás"
          />
        )}

        <fieldset className="space-y-2">
          <legend className="text-xs font-semibold uppercase tracking-wide text-bunker-muted">
            ¿Fuiste?
          </legend>
          <div className="flex gap-2">
            <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border border-bunker-border bg-bunker-bg/40 px-3 py-2 text-sm has-[:checked]:border-bunker-ok has-[:checked]:text-bunker-ok">
              <input
                type="radio"
                name="attended"
                value="yes"
                defaultChecked={existing?.attended === true}
                className="accent-bunker-ok"
              />
              sí, fui
            </label>
            <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border border-bunker-border bg-bunker-bg/40 px-3 py-2 text-sm has-[:checked]:border-bunker-bad has-[:checked]:text-bunker-bad">
              <input
                type="radio"
                name="attended"
                value="no"
                defaultChecked={existing?.attended === false}
                className="accent-bunker-bad"
              />
              falté
            </label>
          </div>
        </fieldset>

        <Textarea
          name="excuse"
          label="Excusa (solo si faltaste)"
          maxLength={400}
          defaultValue={existing?.excuse ?? ""}
          placeholder="tenía que estudiar... (spoiler: nadie te cree)"
        />

        <Button type="submit">guardar</Button>
      </form>
    </Card>
  );
}

// ---- attendance columns ---------------------------------------------------

function AttendanceColumn<T extends AttendanceRow>({
  title,
  accent,
  rows,
  emptyLabel,
  renderItem,
}: {
  title: string;
  accent: "ok" | "bad";
  rows: T[];
  emptyLabel: string;
  renderItem: (row: T) => React.ReactNode;
}) {
  const dotClass = accent === "ok" ? "bg-bunker-ok" : "bg-bunker-bad";
  return (
    <div className="space-y-2">
      <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-bunker-muted">
        <span className={`inline-block h-2 w-2 rounded-full ${dotClass}`} />
        {title} · {rows.length}
      </h2>
      {rows.length === 0 ? (
        <p className="rounded-md border border-dashed border-bunker-border bg-bunker-panel/40 p-4 text-center text-xs text-bunker-muted">
          {emptyLabel}
        </p>
      ) : (
        <ul className="space-y-2">{rows.map(renderItem)}</ul>
      )}
    </div>
  );
}

// ---- missed row (excuse + votes) ------------------------------------------

function MissedRow({
  row,
  hangoutId,
  votes,
  currentMember,
}: {
  row: AttendanceRow;
  hangoutId: string;
  votes: ExcuseVoteRow[];
  currentMember: string | null;
}) {
  const justified = votes.filter((v) => v.is_justified).length;
  const unjustified = votes.length - justified;
  const isSelf =
    currentMember && row.member_name.toLowerCase() === currentMember.toLowerCase();
  const myVote = currentMember
    ? votes.find((v) => v.voter_name.toLowerCase() === currentMember.toLowerCase())
    : undefined;

  return (
    <li className="space-y-2 rounded-md border border-bunker-border bg-bunker-bg/40 p-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">{row.member_name}</span>
        <span className="text-xs text-bunker-bad">ausente</span>
      </div>

      {row.excuse ? (
        <blockquote className="rounded border-l-2 border-bunker-accent/60 bg-bunker-panel/60 px-3 py-2 text-xs italic text-bunker-text/90">
          “{row.excuse}”
        </blockquote>
      ) : (
        <p className="text-xs text-bunker-muted">(sin excusa registrada)</p>
      )}

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-xs">
          <span className="text-bunker-ok">👍 {justified}</span>
          <span className="text-bunker-bad">👎 {unjustified}</span>
        </div>

        {row.excuse && !isSelf && (
          <VoteButtons
            attendanceId={row.id}
            hangoutId={hangoutId}
            myVote={myVote?.is_justified ?? null}
            canVote={Boolean(currentMember)}
          />
        )}
      </div>
    </li>
  );
}

function VoteButtons({
  attendanceId,
  hangoutId,
  myVote,
  canVote,
}: {
  attendanceId: string;
  hangoutId: string;
  myVote: boolean | null;
  canVote: boolean;
}) {
  if (!canVote) {
    return <span className="text-[10px] text-bunker-muted">poné tu nombre para votar</span>;
  }
  return (
    <form action={voteExcuseAction} className="flex gap-1">
      <input type="hidden" name="attendance_id" value={attendanceId} />
      <input type="hidden" name="hangout_id" value={hangoutId} />
      <button
        type="submit"
        name="vote"
        value="justified"
        className={`rounded-md border px-2 py-1 text-xs transition ${
          myVote === true
            ? "border-bunker-ok bg-bunker-ok/10 text-bunker-ok"
            : "border-bunker-border text-bunker-muted hover:border-bunker-ok hover:text-bunker-ok"
        }`}
        aria-label="Votar justificada"
      >
        👍
      </button>
      <button
        type="submit"
        name="vote"
        value="unjustified"
        className={`rounded-md border px-2 py-1 text-xs transition ${
          myVote === false
            ? "border-bunker-bad bg-bunker-bad/10 text-bunker-bad"
            : "border-bunker-border text-bunker-muted hover:border-bunker-bad hover:text-bunker-bad"
        }`}
        aria-label="Votar no justificada"
      >
        👎
      </button>
    </form>
  );
}
