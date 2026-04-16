import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { loginAction } from "@/app/actions/auth";

interface Props {
  searchParams: { next?: string };
}

export default function LoginPage({ searchParams }: Props) {
  const next = searchParams.next ?? "";

  return (
    <Card className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-black">
          Entrar al <span className="text-bunker-accent">Bunker</span>
        </h1>
        <p className="text-sm text-bunker-muted">
          Ingresá con tu cuenta para seguir.
        </p>
      </div>

      <form action={loginAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <Input
          name="email"
          label="Email"
          type="email"
          required
          autoComplete="email"
          placeholder="tu@email.com"
        />
        <Input
          name="password"
          label="Contraseña"
          type="password"
          required
          autoComplete="current-password"
          minLength={6}
          placeholder="••••••••"
        />
        <Button type="submit" className="w-full">
          entrar
        </Button>
      </form>

      <p className="text-center text-xs text-bunker-muted">
        ¿No tenés cuenta?{" "}
        <Link
          href={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"}
          className="text-bunker-accent underline underline-offset-2"
        >
          Crear cuenta
        </Link>
      </p>
    </Card>
  );
}
