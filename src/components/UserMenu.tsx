import { getCurrentUser } from "@/lib/identity";
import { logoutAction } from "@/app/actions/auth";

export async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) return null;

  return (
    <form action={logoutAction} className="flex items-center gap-2">
      <span className="rounded-md border border-bunker-border bg-bunker-panel px-2 py-1 text-xs">
        <span className="font-bold text-bunker-accent">{user.displayName}</span>
      </span>
      <button
        type="submit"
        className="text-xs text-bunker-muted underline underline-offset-2 hover:text-bunker-text"
      >
        salir
      </button>
    </form>
  );
}
