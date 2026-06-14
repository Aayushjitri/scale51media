import { signup } from "@/app/auth/actions";
import Link from "next/link";

const inputCls =
  "w-full bg-[#F5F5F5] border-2 border-transparent text-ink placeholder-light rounded-input px-4 py-3 text-sm focus:outline-none focus:border-accent transition-all";

export default function SignupPage({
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
            <h1 className="heading-m">Create your account</h1>
            <p className="text-sm text-muted mt-1">Start your grooming journey</p>
          </div>

          {searchParams.error && (
            <div className="rounded-input bg-danger/10 border border-danger/30 px-4 py-3 text-sm text-danger flex items-start gap-2">
              <span className="mt-px">⚠</span>
              {searchParams.error}
            </div>
          )}

          <form action={signup} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="name" className="text-xs font-semibold text-muted uppercase tracking-wider">
                Name
              </label>
              <input
                id="name" name="name" type="text" required autoComplete="name"
                placeholder="Your name"
                className={inputCls}
              />
            </div>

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
                autoComplete="new-password" placeholder="At least 6 characters"
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="age" className="text-xs font-semibold text-muted uppercase tracking-wider">
                  Age
                </label>
                <input
                  id="age" name="age" type="number" min={13} max={100}
                  placeholder="Optional"
                  className={inputCls}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="city" className="text-xs font-semibold text-muted uppercase tracking-wider">
                  City
                </label>
                <input
                  id="city" name="city" type="text"
                  placeholder="Optional"
                  className={inputCls}
                />
              </div>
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
          Already have an account?{" "}
          <Link href="/login" className="text-ink font-semibold">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
