import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/auth/actions";
import Link from "next/link";

export default async function Navbar() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let displayName = "";
  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select("name")
      .eq("id", user.id)
      .single();
    displayName = data?.name?.split(" ")[0] ?? user.email?.split("@")[0] ?? "";
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-14">
      <div className="absolute inset-0 bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-white/[0.05]" />

      <div className="relative h-full w-full max-w-md mx-auto flex items-center justify-between px-4">
        <Link href="/home" className="flex items-center gap-2 group">
          <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-sm ring-1 ring-white/10 group-hover:shadow-lg group-hover:shadow-violet-900/40 transition-all">
            ✨
          </span>
          <span className="text-white font-semibold text-sm tracking-tight">
            Sundarification
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {displayName && (
            <span className="hidden sm:flex items-center gap-1.5 text-xs text-[#808090]">
              <span className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-500/30 to-fuchsia-500/30 border border-violet-600/30 flex items-center justify-center text-[10px] font-bold text-violet-300">
                {displayName[0]?.toUpperCase()}
              </span>
              {displayName}
            </span>
          )}
          <form action={logout}>
            <button
              type="submit"
              className="text-xs text-[#606075] border border-[#1e1e2e] rounded-lg px-3 py-1.5 hover:border-violet-700/50 hover:text-violet-400 hover:bg-violet-950/30 transition-all"
            >
              Logout
            </button>
          </form>
        </div>
      </div>
    </nav>
  );
}
