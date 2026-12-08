import { verifyAdminSession } from "@/lib/supabase/queries";
import { LettersManager } from "@/components/admin/LettersManager";
import type { LoveLetter } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminLettersPage() {
  const { supabase } = await verifyAdminSession();
  const { data } = await supabase
    .from("love_letters")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return <LettersManager initialLetters={(data ?? []) as LoveLetter[]} />;
}
