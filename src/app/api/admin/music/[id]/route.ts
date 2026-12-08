import { NextResponse, type NextRequest } from "next/server";
import { verifyAdminSession } from "@/lib/supabase/queries";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { isAdmin, supabase } = await verifyAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const { data: track } = await supabase
    .from("music_tracks")
    .select("id, file_path")
    .eq("id", id)
    .maybeSingle();

  if (!track) {
    return NextResponse.json({ error: "Track not found" }, { status: 404 });
  }

  const { error } = await supabase.from("music_tracks").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (track.file_path) {
    await supabase.storage.from("background-music").remove([track.file_path]);
  }

  return NextResponse.json({ ok: true });
}
