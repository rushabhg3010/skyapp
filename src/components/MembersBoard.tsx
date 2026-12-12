import { useMemo, useState, type ReactNode } from "react";
import { ArrowRight, IndianRupee, Moon, Pencil, Plus, Sun, Sunrise, Trash2, type LucideIcon } from "lucide-react";
import { useStore } from "../lib/store";
import { useUI } from "../lib/ui";
import { useToday } from "../lib/hooks";
import { ATTENDANCE_OPTIONS, type Attendance, type Member } from "../lib/types";
import { SLOT_INFO, SLOTS, formatTime12, slotOf, timeForSlot, type Slot } from "../lib/time";
import { cn } from "../utils/cn";
import { Btn, Card, CardHeader, Empty, SearchBox, Segmented, StatusSelect } from "./ui";
import { RowMenu, type MenuItem } from "./RowMenu";

const SLOT_ICON: Record<Slot, LucideIcon> = { morning: Sunrise, afternoon: Sun, evening: Moon };
const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function daysLabel(days: number[]): string {
  if (days.length === 7) return "Every day";
  if (days.length === 6 && !days.includes(0)) return "Mon–Sat";
  return [1, 2, 3, 4, 5, 6, 0]
    .filter((d) => days.includes(d))
    .map((d) => DAY_SHORT[d])
    .join(" · ");
}

// Compact time chip. Clicking it opens the native time picker; the text is always 12-hour.
function TimeChip({ value, name, onChange }: { value: string; name: string; onChange: (hm: string) => void }) {
  return (
    <div className="relative shrink-0 rounded-lg border border-accent/25 bg-accent/10 px-2 py-1 text-[11px] font-semibold tabular-nums text-accent transition hover:bg-accent/20">
      {formatTime12(value)}
      <input
        type="time"
        lang="en-IN"
        aria-label={`Training time for ${name}`}
        title="Change training time"
        value={value}
        onChange={(e) => {
          if (e.target.value) onChange(e.target.value);
        }}
        onClick={(e) => {
          try {
            e.currentTarget.showPicker?.();
          } catch {
            // showPicker is not available everywhere; typing into the field still works
          }
        }}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}

function MemberRow({
  member,
  status,
  offToday,
  dateKey,
}: {
  member: Member;
  status: Attendance;
  offToday: boolean;
  dateKey: string;
}) {
  const { dispatch } = useStore();
  const { openModal, toast } = useUI();
  const current = slotOf(member.time);

  const moveTo = (slot: Slot) => {
    const next = timeForSlot(member.time, slot);
    if (next === member.time) return toast(`${member.name} is already in ${SLOT_INFO[slot].label}`);
    dispatch({ type: "member/patch", id: member.id, patch: { time: next } });
    toast(`Moved to ${SLOT_INFO[slot].label} · ${formatTime12(next)}`);
  };

  const items: MenuItem[] = [
    { label: "Edit details", icon: <Pencil />, onSelect: () => openModal({ kind: "member", member }) },
    ...SLOTS.map((slot): MenuItem => {
      const Icon = SLOT_ICON[slot];
      return {
        label: `Move to ${SLOT_INFO[slot].label}`,
        icon: <Icon />,
        active: slot === current,
        disabled: slot === current,
        onSelect: () => moveTo(slot),
      };
    }),
    {
      label: member.paymentDue ? "Mark payment settled" : "Flag payment due",
      icon: <IndianRupee />,
      onSelect: () => {
        dispatch({ type: "member/patch", id: member.id, patch: { paymentDue: !member.paymentDue } });
        toast(member.paymentDue ? "Payment marked settled" : "Payment flagged for follow-up");
      },
    },
    {
      label: "Delete member",
      icon: <Trash2 />,
      danger: true,
      onSelect: () => {
        dispatch({ type: "member/delete", id: member.id });
        toast(`${member.name} removed`);
      },
    },
  ];

  return (
    <li className={cn("group rounded-xl px-2.5 py-1.5 transition hover:bg-white/[0.035]", offToday && "opacity-60")}>
      <div className="flex items-center gap-2">
        <TimeChip
          value={member.time}
          name={member.name}
          onChange={(hm) => dispatch({ type: "member/patch", id: member.id, patch: { time: hm } })}
        />
        <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-white" title={member.name}>
          {member.name}
        </p>
        {member.paymentDue && (
          <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" title="Payment follow-up needed" aria-label="Payment follow-up needed" />
        )}
        <RowMenu items={items} label={`Actions for ${member.name}`} />
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <p className="min-w-0 truncate text-xs text-zinc-500">{daysLabel(member.days)}</p>
        {offToday ? (
          <span className="shrink-0 rounded-full bg-white/[0.04] px-2.5 py-1 text-[11px] text-zinc-500 ring-1 ring-inset ring-white/10">
            Off today
          </span>
        ) : (
          <StatusSelect
            value={status}
            options={ATTENDANCE_OPTIONS}
            ariaLabel={`Attendance for ${member.name}`}
            onChange={(v) => dispatch({ type: "attendance/set", date: dateKey, memberId: member.id, status: v })}
          />
        )}
      </div>
    </li>
  );
}

function SlotColumn({
  slot,
  list,
  attendance,
  dateKey,
  wd,
  searching,
}: {
  slot: Slot;
  list: Member[];
  attendance: Record<string, Attendance>;
  dateKey: string;
  wd: number;
  searching: boolean;
}) {
  const info = SLOT_INFO[slot];
  const Icon = SLOT_ICON[slot];
  const completed = list.filter((m) => attendance[m.id] === "completed" && m.days.includes(wd)).length;
  return (
    <div className="flex min-h-0 flex-col rounded-xl border border-white/[0.06] bg-white/[0.015]">
      <div className="flex min-w-0 items-center gap-2.5 px-3 pb-2 pt-3">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent ring-1 ring-inset ring-accent/20">
          <Icon className="h-3.5 w-3.5" />
        </span>
        <div className="min-w-0">
          <p className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-100">{info.title}</p>
          <p className="truncate text-[10px] text-zinc-500">
            {info.window} · {list.length} {list.length === 1 ? "member" : "members"}
            {completed > 0 && <span className="text-emerald-300"> · {completed} done</span>}
          </p>
        </div>
      </div>
      <ul className="flex min-h-0 max-h-[340px] flex-1 flex-col gap-0.5 overflow-y-auto px-1.5 pb-2 xl:max-h-none">
        {list.length === 0 ? (
          <li className="px-2 py-8 text-center text-xs text-zinc-600">
            {searching ? "No match in this section" : "Nobody scheduled here"}
          </li>
        ) : (
          list.map((m) => (
            <MemberRow
              key={m.id}
              member={m}
              status={attendance[m.id] ?? "upcoming"}
              offToday={!m.days.includes(wd)}
              dateKey={dateKey}
            />
          ))
        )}
      </ul>
    </div>
  );
}

interface MembersBoardProps {
  variant: "dash" | "page";
  scope: "today" | "all";
  onScopeChange?: (scope: "today" | "all") => void;
  className?: string;
}

export function MembersBoard({ variant, scope, onScopeChange, className }: MembersBoardProps) {
  const { state } = useStore();
  const { openModal } = useUI();
  const { key, wd } = useToday();
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const attendance = state.logs[key]?.attendance ?? {};

  const scheduled = useMemo(() => state.members.filter((m) => m.days.includes(wd)), [state.members, wd]);
  const visible = useMemo(
    () =>
      state.members.filter(
        (m) => (scope === "all" || m.days.includes(wd)) && (!term || m.name.toLowerCase().includes(term)),
      ),
    [state.members, scope, wd, term],
  );

  // Sections are derived from training time, so the list always stays sorted by time.
  const grouped = useMemo(() => {
    const g: Record<Slot, Member[]> = { morning: [], afternoon: [], evening: [] };
    for (const m of visible) g[slotOf(m.time)].push(m);
    for (const s of SLOTS) g[s].sort((a, b) => a.time.localeCompare(b.time) || a.name.localeCompare(b.name));
    return g;
  }, [visible]);

  const completedToday = scheduled.filter((m) => attendance[m.id] === "completed").length;
  const isDash = variant === "dash";

  let emptyNode: ReactNode = null;
  if (state.members.length === 0) {
    emptyNode = (
      <Empty
        title="No members yet"
        hint="Add your regulars once. They sort by training time automatically and reappear on their training days."
        action={
          <Btn variant="primary" onClick={() => openModal({ kind: "member" })}>
            <Plus className="h-4 w-4" />
            Add first member
          </Btn>
        }
      />
    );
  }

  return (
    <Card className={cn("xl:min-h-0 xl:flex-1", className)}>
      <CardHeader
        title={isDash ? "Today's members" : "Members"}
        meta={
          isDash
            ? `${scheduled.length} scheduled · ${completedToday} completed`
            : `${state.members.length} on roster · ${scheduled.length} today`
        }
      >
        {onScopeChange && (
          <Segmented<"today" | "all">
            label="Show members"
            value={scope}
            onChange={onScopeChange}
            options={[
              { value: "today", label: "Today" },
              { value: "all", label: "All" },
            ]}
          />
        )}
        <SearchBox value={q} onChange={setQ} placeholder="Search name" label="Search members" />
        <Btn size="sm" variant="primary" onClick={() => openModal({ kind: "member" })}>
          <Plus className="h-3.5 w-3.5" />
          Add
        </Btn>
      </CardHeader>
      {emptyNode ?? (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 px-3 pb-3 md:grid-cols-3 xl:grid-rows-[minmax(0,1fr)]">
          {SLOTS.map((slot) => (
            <SlotColumn
              key={slot}
              slot={slot}
              list={grouped[slot]}
              attendance={attendance}
              dateKey={key}
              wd={wd}
              searching={term.length > 0}
            />
          ))}
        </div>
      )}
      {!emptyNode && scheduled.length === 0 && scope === "today" && (
        <p className="flex flex-wrap items-center justify-center gap-1.5 border-t border-white/[0.06] px-4 py-2 text-center text-xs text-zinc-500">
          No one is scheduled today.
          {onScopeChange && (
            <button type="button" onClick={() => onScopeChange("all")} className="inline-flex items-center gap-1 text-accent hover:underline">
              View all members <ArrowRight className="h-3 w-3" />
            </button>
          )}
        </p>
      )}
    </Card>
  );
}
