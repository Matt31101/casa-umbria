"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface SignInState {
  error?: string;
}

export async function signIn(
  _prevState: SignInState | undefined,
  formData: FormData,
): Promise<SignInState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const nextRaw = String(formData.get("next") ?? "/admin");

  if (!email || !password) {
    return { error: "Introduce tu correo electrónico y tu contraseña." };
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { error: "El correo electrónico no tiene un formato válido." };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { error: "Correo o contraseña incorrectos. Vuelve a intentarlo." };
  }

  const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");
  if (adminError || !isAdmin) {
    await supabase.auth.signOut();
    return {
      error: "Esta cuenta no tiene permisos de administración. Contacta con el equipo.",
    };
  }

  const safeNext =
    nextRaw.startsWith("/admin") &&
    !nextRaw.startsWith("//") &&
    nextRaw !== "/admin/login" &&
    !nextRaw.startsWith("/admin/login?")
      ? nextRaw
      : "/admin";

  redirect(safeNext);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
