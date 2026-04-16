"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase/server";

export async function loginAction(formData: FormData): Promise<void> {
  const email = (formData.get("email") as string | null)?.trim();
  const password = formData.get("password") as string | null;

  if (!email || !password) {
    throw new Error("Email y contraseña son obligatorios");
  }

  const supabase = getServerSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    throw new Error(error.message);
  }

  const next = (formData.get("next") as string | null) || "/groups";
  revalidatePath("/", "layout");
  redirect(next);
}

export async function signupAction(formData: FormData): Promise<void> {
  const email = (formData.get("email") as string | null)?.trim();
  const password = formData.get("password") as string | null;
  const displayName = (formData.get("display_name") as string | null)?.trim();
  const next = (formData.get("next") as string | null) || "/groups";

  if (!email || !password || !displayName) {
    throw new Error("Todos los campos son obligatorios");
  }

  if (displayName.length < 2) {
    throw new Error("El apodo debe tener al menos 2 caracteres");
  }

  const supabase = getServerSupabase();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName },
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/", "layout");
  redirect(next);
}

export async function logoutAction(): Promise<void> {
  const supabase = getServerSupabase();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
