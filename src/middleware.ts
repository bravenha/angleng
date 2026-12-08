import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getPublicSupabaseKey, getSupabaseUrl } from "@/lib/utils";
import { verifyGateToken, VISITOR_GATE_COOKIE } from "@/lib/utils/gate";

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabaseUrl = getSupabaseUrl();
  const supabaseKey = getPublicSupabaseKey();

  if (!supabaseUrl || !supabaseKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const { pathname } = request.nextUrl;

  // Refresh session cleanly on every request
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAdminRoute = pathname.startsWith("/admin");
  const isAdminLogin = pathname === "/admin/login";
  const isApiRoute = pathname.startsWith("/api");
  const isUnlockPage = pathname === "/unlock";

  // 1. Protect /admin routes (except /admin/login)
  if (isAdminRoute && !isAdminLogin) {
    if (!user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const { data: isAdmin } = await supabase.rpc("check_is_admin");
    if (!isAdmin) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      loginUrl.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(loginUrl);
    }

    return supabaseResponse;
  }

  // Redirect already authenticated admin away from /admin/login
  if (isAdminLogin && user) {
    const { data: isAdmin } = await supabase.rpc("check_is_admin");
    if (isAdmin) {
      const adminUrl = request.nextUrl.clone();
      adminUrl.pathname = "/admin";
      adminUrl.search = "";
      return NextResponse.redirect(adminUrl);
    }
  }

  // 2. Visitor Password Gate for public storytelling routes
  if (!isAdminRoute && !isApiRoute && !isUnlockPage) {
    try {
      const { data: gateSetting } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "visitor_gate")
        .maybeSingle();

      const gateEnabled = Boolean(
        (gateSetting?.value as { enabled?: boolean } | null)?.enabled
      );

      if (gateEnabled) {
        let allowed = false;

        // Signed-in admin bypasses visitor gate
        if (user) {
          const { data: isAdmin } = await supabase.rpc("check_is_admin");
          if (isAdmin) allowed = true;
        }

        if (!allowed) {
          const gateCookie = request.cookies.get(VISITOR_GATE_COOKIE)?.value;
          allowed = await verifyGateToken(gateCookie);
        }

        if (!allowed) {
          const unlockUrl = request.nextUrl.clone();
          unlockUrl.pathname = "/unlock";
          if (pathname !== "/") {
            unlockUrl.searchParams.set("next", pathname);
          }
          return NextResponse.redirect(unlockUrl);
        }
      }
    } catch {
      // If site_settings query fails temporarily, allow rendering error state cleanly
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2)$).*)",
  ],
};
