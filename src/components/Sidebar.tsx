import { LayoutDashboard, NotebookPen, Settings, Users, type LucideIcon } from "lucide-react";
import type { Route } from "../lib/hooks";
import { cn } from "../utils/cn";
import { BrandMark } from "./TopBar";

export const NAV: { id: Route; label: string; short: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Dashboard", short: "Home", icon: LayoutDashboard },
  { id: "members", label: "Members", short: "Members", icon: Users },
  { id: "notes", label: "Notes", short: "Notes", icon: NotebookPen },
  { id: "settings", label: "Settings", short: "Settings", icon: Settings },
];

export function Sidebar({ route }: { route: Route }) {
  return (
    <aside className="hidden shrink-0 flex-col border-r border-white/[0.07] bg-[#050505] px-2.5 py-4 md:flex md:w-[76px] xl:w-60 xl:px-4">
      <div className="mb-6 flex items-center gap-3 px-1 md:justify-center xl:justify-start">
        <BrandMark className="h-9 w-9" />
        <div className="hidden min-w-0 xl:block">
          <p className="text-sm font-semibold tracking-[0.2em] text-white">SKY</p>
          <p className="text-[11px] text-zinc-500">Personal Command Center</p>
        </div>
      </div>
      <nav aria-label="Main" className="flex flex-col gap-1">
        {NAV.map((item) => {
          const active = item.id === route;
          return (
            <a
              key={item.id}
              href={`#/${item.id}`}
              aria-current={active ? "page" : undefined}
              title={item.label}
              className={cn(
                "flex h-10 items-center gap-3 rounded-xl px-2.5 text-sm font-medium transition md:justify-center xl:justify-start",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
                active ? "bg-accent/15 text-white ring-1 ring-accent/30" : "text-zinc-400 hover:bg-white/[0.05] hover:text-white",
              )}
            >
              <item.icon className={cn("h-[18px] w-[18px] shrink-0", active && "text-accent")} />
              <span className="hidden truncate xl:inline">{item.label}</span>
            </a>
          );
        })}
      </nav>
      <p className="mt-auto hidden px-2 text-[11px] leading-relaxed text-zinc-600 xl:block">
        Asia/Kolkata · 12-hour clock
        <br />
        Saved in this browser
      </p>
    </aside>
  );
}

export function BottomNav({ route }: { route: Route }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-white/[0.07] bg-black/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {NAV.map((item) => {
        const active = item.id === route;
        return (
          <a
            key={item.id}
            href={`#/${item.id}`}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition",
              active ? "text-accent" : "text-zinc-500 hover:text-zinc-200",
            )}
          >
            <item.icon className="h-5 w-5" />
            <span>{item.short}</span>
          </a>
        );
      })}
    </nav>
  );
}
