import { useStore } from "../lib/store";
import { useToday } from "../lib/hooks";
import { formatDMY } from "../lib/time";
import { cn } from "../utils/cn";
import { Card } from "./ui";

function Metric({ label, value, sub, tone = "text-white" }: { label: string; value: number; sub: string; tone?: string }) {
  return (
    <div className="flex min-w-0 flex-col justify-center px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">{label}</p>
      <p className={cn("mt-0.5 text-2xl font-semibold leading-none tracking-tight tabular-nums", tone)}>{value}</p>
      <p className="mt-1 truncate text-[11px] text-zinc-500">{sub}</p>
    </div>
  );
}

// Deliberately minimal: today's sessions and payment flags only.
export function BusinessTracker({ className }: { className?: string }) {
  const { state } = useStore();
  const { key, wd } = useToday();
  const attendance = state.logs[key]?.attendance ?? {};

  const scheduled = state.members.filter((m) => m.days.includes(wd));
  const total = scheduled.length;
  const completed = scheduled.filter((m) => attendance[m.id] === "completed").length;
  const absent = scheduled.filter((m) => attendance[m.id] === "absent").length;
  const pending = Math.max(0, total - completed - absent);
  const percent = total ? Math.round((completed / total) * 100) : 0;

  const dueNames = state.members.filter((m) => m.paymentDue).map((m) => m.name);
  const payments = dueNames.length;
  const paymentSub =
    payments === 0 ? "All clear" : dueNames.slice(0, 2).join(", ") + (payments > 2 ? ` +${payments - 2} more` : "");

  return (
    <Card className={cn("relative flex-col overflow-hidden sm:flex-row sm:items-stretch", className)}>
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:w-52 sm:shrink-0 sm:flex-col sm:items-start sm:justify-center sm:border-r sm:border-white/[0.06]">
        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-300">Business tracker</h2>
          <p className="mt-0.5 text-[11px] text-zinc-500">Today · {formatDMY(key)}</p>
        </div>
        <p className="text-[11px] text-zinc-500 sm:hidden">{absent > 0 ? `${absent} absent` : ""}</p>
      </div>
      <div className="grid flex-1 grid-cols-2 divide-white/[0.06] sm:grid-cols-4 sm:divide-x">
        <div className="border-b border-white/[0.06] sm:border-b-0">
          <Metric label="Total sessions" value={total} sub={absent > 0 ? `${absent} absent` : "Scheduled today"} />
        </div>
        <div className="border-b border-l border-white/[0.06] sm:border-b-0 sm:border-l-0">
          <Metric label="Completed" value={completed} sub={total ? `${percent}% of today` : "None yet"} tone="text-emerald-300" />
        </div>
        <div className="border-t border-white/[0.06] sm:border-t-0">
          <Metric label="Pending" value={pending} sub="Upcoming or present" tone="text-accent" />
        </div>
        <div className="border-l border-t border-white/[0.06] sm:border-l sm:border-t-0">
          <Metric
            label="Payments to follow up"
            value={payments}
            sub={paymentSub}
            tone={payments > 0 ? "text-amber-300" : "text-zinc-300"}
          />
        </div>
      </div>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-white/[0.05]">
        <div
          className="h-full bg-linear-to-r from-accent to-sky-300 transition-[width] duration-700 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </Card>
  );
}
