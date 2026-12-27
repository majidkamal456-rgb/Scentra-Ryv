import Link from "next/link";

export function PromoTopBar() {
  return (
    <div className="relative z-[60] border-b border-[var(--gold)]/25 bg-[#0a0a0a]">
      <div
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          background:
            "linear-gradient(90deg, transparent, color-mix(in srgb, var(--gold) 12%, transparent), transparent)",
        }}
      />
      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-1.5 px-2 py-2 sm:flex-row sm:justify-between sm:gap-4 sm:px-4 sm:py-2.5 lg:px-8">
        <p className="text-center text-[9px] leading-tight tracking-[0.12em] text-[var(--gold)] uppercase sm:text-[11px] sm:tracking-[0.16em]">
          <span className="sm:hidden">Buy 1 · free 5ml tester + free delivery</span>
          <span className="hidden sm:inline">
            Buy 1 perfume, get a FREE 5ml tester + FREE home delivery
          </span>
        </p>
        <Link
          href="/shop"
          className="min-h-8 px-2 text-[9px] leading-8 tracking-[0.16em] text-[var(--fg)]/85 underline-offset-2 transition hover:text-[var(--gold)] hover:underline uppercase sm:min-h-0 sm:px-0 sm:text-[11px] sm:leading-normal sm:tracking-[0.18em]"
        >
          Shop now
        </Link>
      </div>
    </div>
  );
}
