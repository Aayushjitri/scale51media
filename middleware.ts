import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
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
    }
  );

  // Refresh session — do not remove, required for auth to work server-side
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  const isAuthRoute = pathname === "/login" || pathname === "/signup";
  const isPublicRoot = pathname === "/";
  const isPublicMarketing = pathname.startsWith("/scale51");
  const isOnboarding = pathname === "/onboarding";

  // Unauthenticated → redirect to login (except public routes)
  if (!user && !isAuthRoute && !isPublicRoot && !isPublicMarketing) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isPublicMarketing) {
    return supabaseResponse;
  }

  // Authenticated on auth pages → go straight into the app
  if (user && isAuthRoute) {
    const onboardingDone = user.user_metadata?.onboarding_completed === true;
    const dest = onboardingDone ? "/upload" : "/onboarding";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  if (user && !isPublicRoot) {
    const onboardingDone = user.user_metadata?.onboarding_completed === true;

    // Onboarding not complete → gate every app page behind /onboarding
    if (!onboardingDone && !isOnboarding) {
      return NextResponse.redirect(new URL("/onboarding", request.url));
    }

    // Onboarding already done → skip /onboarding if navigated to directly
    if (onboardingDone && isOnboarding) {
      return NextResponse.redirect(new URL("/upload", request.url));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
