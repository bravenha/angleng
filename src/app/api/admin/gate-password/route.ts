import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { verifyAdminSession } from "@/lib/supabase/queries";

function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export async function POST(request: NextRequest) {
  const { isAdmin, supabase } = await verifyAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { password?: string };
    const password = (body.password ?? "").trim();

    if (!password) {
      const { error } = await supabase
        .from("site_settings")
        .delete()
        .eq("key", "visitor_gate_password_hash");
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ ok: true, cleared: true });
    }

    if (password.length < 3 || password.length > 128) {
      return NextResponse.json(
        { error: "Passcode must be between 3 and 128 characters." },
        { status: 400 }
      );
    }

    const hash = hashPasswordScrypt(password);
    const { error } = await supabase.from("site_settings").upsert(
      {
        key: "visitor_gate_password_hash",
        value: { hash, updated_at: new Date().toISOString() },
        is_public: false,
      },
      { onConflict: "key" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to save passcode." },
      { status: 500 }
    );
  }
}
