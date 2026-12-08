export const VISITOR_GATE_COOKIE = "angleng_gate_session";
const GATE_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getGateSecret(): string {
  return (
    process.env.VISITOR_GATE_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    "fallback-dev-gate-secret-please-set-VISITOR_GATE_SECRET"
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmacSha256(payload: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return toBase64Url(new Uint8Array(signature));
}

function constantTimeEquals(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function createGateToken(): Promise<{ token: string; maxAge: number }> {
  const exp = Math.floor(Date.now() / 1000) + GATE_SESSION_MAX_AGE_SECONDS;
  const payload = `unlocked.${exp}`;
  const sig = await hmacSha256(payload, getGateSecret());
  return {
    token: `${payload}.${sig}`,
    maxAge: GATE_SESSION_MAX_AGE_SECONDS,
  };
}

export async function verifyGateToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "unlocked") return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }
  const payload = `${parts[0]}.${parts[1]}`;
  const expectedSig = await hmacSha256(payload, getGateSecret());
  return constantTimeEquals(parts[2], expectedSig);
}
