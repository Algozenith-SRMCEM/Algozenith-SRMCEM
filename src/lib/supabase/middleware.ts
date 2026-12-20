import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return response;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list: Parameters<SetAllCookies>[0]) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const { data } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const needsAuth = path.startsWith("/dashboard") || (path.startsWith("/admin") && path !== "/admin/login");

  if (needsAuth && !data.user) {
    const url = request.nextUrl.clone();
    url.pathname = path.startsWith("/admin") ? "/admin/login" : "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }
  const recovery = path === "/admin" || path.startsWith("/admin/") || path === "/auth/callback"
    || path === "/login" || path === "/dashboard/profile" || path === "/maintenance";
  if (!recovery) {
    const { data: paused } = await supabase.rpc("maintenance_active");
    if (paused) {
      if (request.method !== "GET" && request.method !== "HEAD")
        return new NextResponse("Maintenance in progress", { status: 503, headers: { "Retry-After": "300" } });
      return NextResponse.redirect(new URL("/maintenance", request.url));
    }
  }
  return response;
}
