import { login } from "@/app/auth/actions";
import Link from "next/link";

const inputCls =
  "w-full bg-[#F5F5F5] border-2 border-transparent text-ink placeholder-light rounded-input px-4 py-3 text-sm focus:outline-none focus:border-accent transition-all";

export default function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  return (
    <main className="min-h-screen bg-cream flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm mx-auto flex flex-col gap-6">
        <Link href="/" className="text-2xl font-bold text-ink text-center">
          FaceCard
        </Link>

        <div className="bg-surface rounded-card shadow-card p-6 flex flex-col gap-6">
          <div className="text-center">
            <h1 className="heading-m">Welcome back</h1>
            <p className="text-sm text-muted mt-1">Sign in to your account</p>
          </div>

          {searchParams.error && (
            <div className="rounded-input bg-danger/10 border border-danger/30 px-4 py-3 text-sm text-danger flex items-start gap-2">
              <span className="mt-px">⚠</span>
              {searchParams.error}
            </div>
          )}

          <form action={login} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-xs font-semibold text-muted uppercase tracking-wider">
                Email
              </label>
              <input
                id="email" name="email" type="email" required autoComplete="email"
                placeholder="you@example.com"
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-xs font-semibold text-muted uppercase tracking-wider">
                Password
              </label>
              <input
                id="password" name="password" type="password" required minLength={6}
                autoComplete="current-password" placeholder="••••••••"
                className={inputCls}
              />
            </div>

            <button
              type="submit"
              className="mt-1 w-full py-3.5 rounded-pill bg-accent text-ink font-bold text-sm shadow-accent active:scale-[0.97] transition-transform"
            >
              Continue →
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-muted">
          No account?{" "}
          <Link href="/signup" className="text-ink font-semibold">
            Create one
          </Link>
        </p>
      </div>
    </main>
  );
}
