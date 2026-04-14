import { getCurrentMemberName } from "@/lib/identity";
import { setMemberNameAction, clearMemberNameAction } from "@/app/actions/identity";

// Header widget. Shows the active "who am I" name or a tiny form to set it.
// Purely a Server Component: the form submits to a server action and the page
// re-renders with the updated cookie.
export function NameBadge() {
  const name = getCurrentMemberName();

  if (!name) {
    return (
      <form action={setMemberNameAction} className="flex items-center gap-2">
        <input
          name="name"
          required
          maxLength={40}
          placeholder="tu nombre"
          className="w-32 rounded-md border border-bunker-border bg-bunker-panel px-2 py-1 text-xs text-bunker-text placeholder:text-bunker-muted focus:border-bunker-accent focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-md bg-bunker-accent px-2 py-1 text-xs font-bold uppercase text-black"
        >
          entrar
        </button>
      </form>
    );
  }

  return (
    <form action={clearMemberNameAction} className="flex items-center gap-2">
      <span className="rounded-md border border-bunker-border bg-bunker-panel px-2 py-1 text-xs">
        <span className="text-bunker-muted">soy </span>
        <span className="font-bold text-bunker-accent">{name}</span>
      </span>
      <button
        type="submit"
        className="text-xs text-bunker-muted underline underline-offset-2 hover:text-bunker-text"
      >
        cambiar
      </button>
    </form>
  );
}
