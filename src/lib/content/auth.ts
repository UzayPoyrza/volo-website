import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function getContentAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: isAdmin, error } = await supabase.rpc("is_content_admin");
  if (error || !isAdmin) return null;

  return { supabase, user };
}

export async function requireContentAdmin() {
  const admin = await getContentAdmin();
  if (!admin) redirect("/dashboard/login");
  return admin;
}
