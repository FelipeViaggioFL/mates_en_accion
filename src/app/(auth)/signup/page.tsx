import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { signupAction } from "@/app/actions/auth";

interface Props {
  searchParams: { next?: string };
}

export default function SignupPage({ searchParams }: Props) {
  const next = searchParams.next ?? "";

  return (
    <Card className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-black">
          Crear cuenta en el <span className="text-bunker-accent">Bunker</span>
        </h1>
        <p className="text-sm text-bunker-muted">
          Elegí un apodo — es lo que ven tus amigos.
        </p>
      </div>

      <form action={signupAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <Input
          name="display_name"
          label="Apodo"
          required
          minLength={2}
          maxLength={40}
          autoComplete="nickname"
          placeholder="Fede, Pancho, El Tuerto..."
        />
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
          autoComplete="new-password"
          minLength={6}
          placeholder="mínimo 6 caracteres"
        />
        <Button type="submit" className="w-full">
          crear cuenta
        </Button>
      </form>

      <p className="text-center text-xs text-bunker-muted">
        ¿Ya tenés cuenta?{" "}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
          className="text-bunker-accent underline underline-offset-2"
        >
          Entrar
        </Link>
      </p>
    </Card>
  );
}
