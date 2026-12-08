import { NextResponse, type NextRequest } from "next/server";
import { verifyAdminSession } from "@/lib/supabase/queries";
import { signStorageUrls, type StorageRef } from "@/lib/supabase/storage";

export async function POST(request: NextRequest) {
  const { isAdmin } = await verifyAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { refs?: StorageRef[] };
    const refs = Array.isArray(body.refs) ? body.refs.slice(0, 100) : [];
    const signed = await signStorageUrls(refs);
    return NextResponse.json({
      urls: Object.fromEntries(signed.entries()),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to sign URLs" },
      { status: 500 }
    );
  }
}
