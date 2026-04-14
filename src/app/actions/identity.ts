"use server";

import { revalidatePath } from "next/cache";
import {
  clearCurrentMemberName,
  setCurrentMemberName,
} from "@/lib/identity";
import { normalizeName } from "@/lib/format";

export async function setMemberNameAction(formData: FormData): Promise<void> {
  const raw = formData.get("name");
  if (typeof raw !== "string") return;
  const name = normalizeName(raw);
  if (name.length === 0) return;
  setCurrentMemberName(name);
  revalidatePath("/", "layout");
}

export async function clearMemberNameAction(): Promise<void> {
  clearCurrentMemberName();
  revalidatePath("/", "layout");
}
