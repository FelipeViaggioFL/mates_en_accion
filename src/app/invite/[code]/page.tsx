import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { getCurrentUser } from "@/lib/identity";
import { getGroupByInviteCode } from "@/lib/groups";
import { joinGroupAction } from "@/app/actions/groups";
import { redirect } from "next/navigation";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface Props {
  params: { code: string };
}

export default async function InvitePage({ params }: Props) {
  const user = await getCurrentUser();

  // If not logged in, middleware should redirect to login.
  // But as a safety net:
  if (!user) {
    redirect(`/signup?next=/invite/${params.code}`);
  }

  const group = await getGroupByInviteCode(params.code);

  if (!group) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Card className="max-w-sm space-y-4 text-center">
          <h1 className="text-xl font-black">Código inválido</h1>
          <p className="text-sm text-bunker-muted">
            El código de invitación no existe o ya no es válido.
          </p>
          <Link href="/groups">
            <Button variant="secondary">Volver a mis bunkers</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <Card className="max-w-sm space-y-4 text-center">
        <h1 className="text-xl font-black">
          Te invitaron a{" "}
          <span className="text-bunker-accent">{group.name}</span>
        </h1>
        <p className="text-sm text-bunker-muted">
          ¿Querés unirte a este bunker?
        </p>
        <form action={joinGroupAction}>
          <input type="hidden" name="invite_code" value={params.code} />
          <Button type="submit" className="w-full">
            Unirme
          </Button>
        </form>
      </Card>
    </div>
  );
}
