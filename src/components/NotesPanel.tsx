import { useMemo, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { useStore } from "../lib/store";
import { useUI } from "../lib/ui";
import { uid } from "../lib/storage";
import { NOTE_TAGS, type Note, type NoteTag } from "../lib/types";
import { dateKeyFromTs, formatDMY } from "../lib/time";
import { cn } from "../utils/cn";
import { Btn, Card, CardHeader, Empty, inputClass, SearchBox } from "./ui";

function NoteCard({ note, onOpen }: { note: Note; onOpen: () => void }) {
  const tagLabel = NOTE_TAGS.find((t) => t.value === note.tag)?.label;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-[92px] shrink-0 flex-col rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-left transition hover:border-white/15 hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
    >
      {note.title && <p className="truncate text-[13px] font-semibold text-white">{note.title}</p>}
      <p className={cn("line-clamp-3 whitespace-pre-line text-xs leading-relaxed text-zinc-400", note.title && "mt-1")}>
        {note.body}
      </p>
      <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-[10px] text-zinc-500">
        {tagLabel ? (
          <span className="rounded-full bg-accent/12 px-2 py-0.5 font-medium text-accent ring-1 ring-inset ring-accent/20">{tagLabel}</span>
        ) : (
          <span />
        )}
        <span className="tabular-nums">{formatDMY(dateKeyFromTs(note.updatedAt))}</span>
      </div>
    </button>
  );
}

export function NotesPanel({ variant, className }: { variant: "dash" | "page"; className?: string }) {
  const { state, dispatch } = useStore();
  const { openModal, toast } = useUI();
  const [draft, setDraft] = useState("");
  const [tag, setTag] = useState<NoteTag | "all">("all");
  const [q, setQ] = useState("");
  const isDash = variant === "dash";
  const term = q.trim().toLowerCase();

  const notes = useMemo(() => [...state.notes].sort((a, b) => b.updatedAt - a.updatedAt), [state.notes]);
  const list = notes.filter(
    (n) =>
      (tag === "all" || n.tag === tag) &&
      (!term || `${n.title} ${n.body}`.toLowerCase().includes(term)),
  );
  const shown = isDash ? list.slice(0, 12) : list;

  // Quick capture: type a thought and press Enter.
  const capture = (e: FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    const now = Date.now();
    dispatch({ type: "note/upsert", note: { id: uid(), title: "", body, tag: null, createdAt: now, updatedAt: now } });
    setDraft("");
    toast("Note saved");
  };

  return (
    <Card className={cn("xl:min-h-0 xl:flex-1", className)}>
      <CardHeader title="Quick notes" meta={state.notes.length ? `${state.notes.length} saved` : undefined}>
        {!isDash && <SearchBox value={q} onChange={setQ} placeholder="Search notes" label="Search notes" />}
        <Btn size="sm" variant="primary" onClick={() => openModal({ kind: "note" })}>
          <Plus className="h-3.5 w-3.5" />
          New note
        </Btn>
      </CardHeader>
      <form onSubmit={capture} className="px-3 pb-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Jot something down and press Enter…"
          aria-label="Quick note"
          maxLength={2000}
          className={cn(inputClass, "h-9 py-2 text-[13px]")}
        />
      </form>
      {!isDash && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-3" role="radiogroup" aria-label="Filter by category">
          {(["all", ...NOTE_TAGS.map((t) => t.value)] as const).map((value) => {
            const label = value === "all" ? "All" : NOTE_TAGS.find((t) => t.value === value)?.label ?? value;
            const active = tag === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTag(value)}
                className={cn(
                  "h-7 rounded-full px-3 text-xs font-medium ring-1 ring-inset transition",
                  active ? "bg-accent/20 text-accent ring-accent/40" : "bg-white/[0.03] text-zinc-400 ring-white/10 hover:text-zinc-200",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}
      {state.notes.length === 0 ? (
        <Empty
          compact={isDash}
          title="No notes yet"
          hint="Member requirements, business ideas, content ideas, reminders. Capture them here."
        />
      ) : shown.length === 0 ? (
        <Empty compact title="No notes match this filter" />
      ) : (
        <div
          className={cn(
            "min-h-0 flex-1 overflow-y-auto px-3 pb-3",
            isDash ? "flex max-h-[240px] flex-col gap-2 xl:max-h-none" : "grid grid-cols-1 content-start gap-2.5 sm:grid-cols-2 xl:grid-cols-3",
          )}
        >
          {shown.map((n) => (
            <NoteCard key={n.id} note={n} onOpen={() => openModal({ kind: "note", note: n })} />
          ))}
        </div>
      )}
    </Card>
  );
}
