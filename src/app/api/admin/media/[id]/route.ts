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
  if (!id) {
    return NextResponse.json({ error: "Missing media id" }, { status: 400 });
  }

  const { data: media, error: fetchError } = await supabase
    .from("media")
    .select("id, bucket_name, file_path, thumbnail_path")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !media) {
    return NextResponse.json({ error: "Media not found" }, { status: 404 });
  }

  // Delete database row first so references clear cleanly
  const { error: deleteRowError } = await supabase
    .from("media")
    .delete()
    .eq("id", id);

  if (deleteRowError) {
    return NextResponse.json(
      { error: deleteRowError.message },
      { status: 400 }
    );
  }

  // Clean up files from Supabase Storage
  const pathsToRemove = [media.file_path];
  if (media.thumbnail_path) {
    pathsToRemove.push(media.thumbnail_path);
  }
  await supabase.storage.from(media.bucket_name).remove(pathsToRemove);

  return NextResponse.json({ ok: true });
}
