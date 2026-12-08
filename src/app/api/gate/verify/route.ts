import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createGateToken, VISITOR_GATE_COOKIE } from "@/lib/utils/gate";
import { visitorGateVerifySchema } from "@/lib/validations/schemas";

const attemptWindow = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 10 * 60 * 1000;

function verifyScryptHash(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    const now = Date.now();
    const record = attemptWindow.get(ip);
    if (record && record.resetAt > now && record.count >= MAX_ATTEMPTS) {
      return NextResponse.json(
        { error: "Too many attempts. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = visitorGateVerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid passcode" },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();
    if (!adminClient) {
      return NextResponse.json(
        {
          error:
            "Server passcode verification requires SUPABASE_SERVICE_ROLE_KEY to be configured.",
        },
        { status: 503 }
      );
    }

    const { data: hashRow } = await adminClient
      .from("site_settings")
      .select("value")
      .eq("key", "visitor_gate_password_hash")
      .maybeSingle();

    const storedHash = (hashRow?.value as { hash?: string } | null)?.hash;
    if (!storedHash) {
      return NextResponse.json(
        { error: "No passcode has been configured by the admin yet." },
        { status: 400 }
      );
    }

    const isValid = verifyScryptHash(parsed.data.password, storedHash);
    if (!isValid) {
      const nextCount = record && record.resetAt > now ? record.count + 1 : 1;
      attemptWindow.set(ip, {
        count: nextCount,
        resetAt: record && record.resetAt > now ? record.resetAt : now + WINDOW_MS,
      });
      return NextResponse.json(
        { error: "That passcode isn't quite right. Please try again." },
        { status: 401 }
      );
    }

    attemptWindow.delete(ip);

    const { token, maxAge } = await createGateToken();
    const response = NextResponse.json({ ok: true });
    response.cookies.set(VISITOR_GATE_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to verify passcode right now." },
      { status: 500 }
    );
  }
}
