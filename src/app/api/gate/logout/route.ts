import { NextResponse } from "next/server";
import { VISITOR_GATE_COOKIE } from "@/lib/utils/gate";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(VISITOR_GATE_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
