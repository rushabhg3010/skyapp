import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { useNow } from "../lib/hooks";
import { formatClock } from "../lib/time";
import { useUI } from "../lib/ui";
import { cn } from "../utils/cn";
import { Btn } from "./ui";

// The SKY mark: an infinity loop on a white tile, with a blue light that travels around it forever.
// The blue light is the same loop drawn with a moving dash (the .logo-trail animation in index.css).
const LOOP = "M20 20C14 12 6 12 6 20C6 28 14 28 20 20C26 12 34 12 34 20C34 28 26 28 20 20Z";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("shrink-0", className)} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#ffffff" />
      <path d={LOOP} pathLength={100} fill="none" stroke="#0a0a0a" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      <path
        d={LOOP}
        pathLength={100}
        fill="none"
        stroke="#2F80FF"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="20 80"
        className="logo-trail"
      />
    </svg>
  );
}

export function LiveClock({ className }: { className?: string }) {
  const now = useNow();
  return (
    <div
      className={cn(
        "flex h-12 items-center gap-2 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.03] px-3 text-white sm:gap-3 sm:px-4",
        className,
      )}
    >
      <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
      </span>
      <time dateTime={now.toISOString()} className="text-[16px] font-semibold tabular-nums tracking-tight sm:text-[19px]">
        {formatClock(now)}
      </time>
    </div>
  );
}

// Three columns on desktop: title on the left, clock in the middle, Quick add on the right.
// On phones they stack: title, clock, then a full-width Quick add.
export function TopBar({ title, subtitle, className }: { title: ReactNode; subtitle?: string; className?: string }) {
  const { openModal } = useUI();
  return (
    <header
      className={cn(
        "grid grid-cols-1 items-center gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-4",
        className,
      )}
    >
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2.5 md:hidden">
          <BrandMark className="h-8 w-8" />
          <span className="text-sm font-semibold tracking-[0.2em] text-white">SKY</span>
        </div>
        <h1 className="truncate text-xl font-semibold tracking-tight text-white xl:text-[22px]">{title}</h1>
        {subtitle && <p className="mt-0.5 text-xs leading-relaxed text-zinc-400 xl:text-[13px]">{subtitle}</p>}
      </div>

      <div className="flex justify-center">
        <LiveClock />
      </div>

      <div className="flex items-center justify-start md:justify-end">
        <Btn
          variant="primary"
          onClick={() => openModal({ kind: "quick" })}
          className="h-12 w-full px-5 hover:-translate-y-0.5 md:w-auto"
        >
          <Plus className="h-4 w-4" />
          Quick add
        </Btn>
      </div>
    </header>
  );
}
