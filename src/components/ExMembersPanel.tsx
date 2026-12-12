import { useMemo } from "react";
import { Check, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { useStore } from "../lib/store";
import { useUI } from "../lib/ui";
import { useToday } from "../lib/hooks";
import { EX_STATUS_OPTIONS, type ExMember, type ExStatus } from "../lib/types";
import { formatDMY } from "../lib/time";
import { cn } from "../utils/cn";
import { Btn, Card, CardHeader, Empty, StatusSelect } from "./ui";
import { RowMenu, type MenuItem } from "./RowMenu";

const STATUS_RANK: Record<ExStatus, number> = { follow_up: 0, contacted: 1, rejoined: 2, not_interested: 3 };

// Follow-ups due first (earliest date first), then everyone else by status.
function byPriority(a: ExMember, b: ExMember): number {
  return (
    STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
    (a.followUpOn ?? "9999-12-31").localeCompare(b.followUpOn ?? "9999-12-31") ||
    a.name.localeCompare(b.name)
  );
}

function ExRow({ ex, today }: { ex: ExMember; today: string }) {
  const { dispatch } = useStore();
  const { openModal, toast } = useUI();
  const overdue = ex.status === "follow_up" && !!ex.followUpOn && ex.followUpOn <= today;

  const markContacted = () => {
    dispatch({ type: "exmember/patch", id: ex.id, patch: { status: "contacted", lastContact: today } });
    toast(`${ex.name} marked as contacted`);
  };

  const markRejoined = () => {
    dispatch({ type: "exmember/patch", id: ex.id, patch: { status: "rejoined" } });
    toast(`${ex.name} is back in the gym`);
  };

  const items: MenuItem[] = [
    { label: "Mark contacted today", icon: <Check />, onSelect: markContacted },
    { label: "Mark rejoined", icon: <Sparkles />, onSelect: markRejoined, disabled: ex.status === "rejoined" },
    { label: "Edit details", icon: <Pencil />, onSelect: () => openModal({ kind: "exmember", exMember: ex }) },
    {
      label: "Delete",
      icon: <Trash2 />,
      danger: true,
      onSelect: () => {
        dispatch({ type: "exmember/delete", id: ex.id });
        toast(`${ex.name} removed`);
      },
    },
  ];

  const dateText = ex.followUpOn
    ? `${overdue ? "Overdue · " : "Follow up "}${formatDMY(ex.followUpOn)}`
    : ex.lastContact
      ? `Last contact ${formatDMY(ex.lastContact)}`
      : "No follow-up date";

  return (
    <li className="flex flex-col gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5 transition hover:border-white/15">
      <div className="flex items-center gap-2">
        <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-white" title={ex.name}>
          {ex.name}
        </p>
        {ex.leftOn && <span className="shrink-0 text-[10px] text-zinc-500">Left {formatDMY(ex.leftOn)}</span>}
        <RowMenu items={items} label={`Actions for ${ex.name}`} />
      </div>
      <div className="flex items-center justify-between gap-2">
        <StatusSelect
          value={ex.status}
          options={EX_STATUS_OPTIONS}
          ariaLabel={`Follow-up status for ${ex.name}`}
          onChange={(v) => dispatch({ type: "exmember/patch", id: ex.id, patch: { status: v } })}
        />
        <span className={cn("min-w-0 truncate text-[11px]", overdue ? "text-rose-300" : "text-zinc-500")}>{dateText}</span>
      </div>
    </li>
  );
}

// Full width on desktop: three cards per row, scrolling after about two rows.
export function ExMembersPanel({ className }: { className?: string }) {
  const { state } = useStore();
  const { openModal } = useUI();
  const { key } = useToday();
  const list = useMemo(() => [...state.exMembers].sort(byPriority), [state.exMembers]);
  const toFollow = state.exMembers.filter((e) => e.status === "follow_up").length;

  return (
    <Card className={cn("shrink-0", className)}>
      <CardHeader
        title="Ex-members"
        meta={state.exMembers.length ? `${toFollow} to follow up · ${state.exMembers.length} saved` : undefined}
      >
        <Btn size="sm" variant="primary" onClick={() => openModal({ kind: "exmember" })}>
          <Plus className="h-3.5 w-3.5" />
          Add ex-member
        </Btn>
      </CardHeader>
      {list.length === 0 ? (
        <Empty
          compact
          title="No ex-members saved yet"
          hint="Add members who left the gym and keep their follow-ups here."
          action={
            <Btn variant="secondary" size="sm" onClick={() => openModal({ kind: "exmember" })}>
              Add first ex-member
            </Btn>
          }
        />
      ) : (
        <ul className="grid grid-cols-1 content-start gap-2 overflow-y-auto px-3 pb-3 max-h-[300px] sm:grid-cols-2 xl:max-h-[236px] xl:grid-cols-3">
          {list.map((ex) => (
            <ExRow key={ex.id} ex={ex} today={key} />
          ))}
        </ul>
      )}
    </Card>
  );
}
