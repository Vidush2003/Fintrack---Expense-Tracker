import { Landmark } from "lucide-react";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-canvas">
      {/* Editorial left panel */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between border-r border-hairline bg-ink px-12 py-12 text-paper">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-deep text-paper">
            <Landmark className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold tracking-tight">FinTrack</span>
        </div>

        <div className="max-w-md space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-tint/80">
            Personal Finance Ledger
          </p>
          <h1 className="text-3xl font-bold leading-tight tracking-tight">
            Clarity over every rupee earned and spent.
          </h1>
          <p className="text-sm leading-relaxed text-paper/70">
            Track income streams, categorize daily expenditure, and review your monthly savings
            rate in a calm, distraction-free ledger.
          </p>
        </div>

        <div className="border-t border-paper/15 pt-6 flex items-center justify-between text-xs text-paper/55">
          <span>Precision minor-unit accounting</span>
          <span className="font-money">INR (₹)</span>
        </div>
      </aside>

      {/* Form area */}
      <main className="lg:col-span-7 flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-deep text-paper">
              <Landmark className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-base font-bold tracking-tight text-ink">FinTrack</span>
          </div>

          <div className="mb-7">
            <h2 className="text-2xl font-bold tracking-tight text-ink">{title}</h2>
            {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
          </div>

          <div className="rounded-2xl border border-hairline bg-paper p-6 sm:p-8 shadow-xs">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
