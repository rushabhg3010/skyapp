import { useState, type FormEvent, type ReactNode } from "react";
import { Btn, DeleteButton, Field, inputClass, Toggle } from "./ui";
import { useStore } from "../lib/store";
import { useUI } from "../lib/ui";
import { uid } from "../lib/storage";
import { EX_STATUS_OPTIONS, NOTE_TAGS, type ExMember, type ExStatus, type Member, type Note, type NoteTag } from "../lib/types";
import { DAY_CHIPS, SLOT_INFO, slotOf } from "../lib/time";
import { cn } from "../utils/cn";

function FormFooter({ onDelete, saveLabel, deleteLabel }: { onDelete?: () => void; saveLabel: string; deleteLabel?: string }) {
  const { closeModal } = useUI();
  return (
    <div className="mt-6 flex items-center gap-2 border-t border-white/[0.07] pt-4">
      {onDelete && <DeleteButton onConfirm={onDelete} label={deleteLabel ?? "Delete"} />}
      <div className="ml-auto flex items-center gap-2">
        <Btn variant="ghost" onClick={closeModal}>
          Cancel
        </Btn>
        <Btn type="submit" variant="primary">
          {saveLabel}
        </Btn>
      </div>
    </div>
  );
}

function FormError({ message }: { message: string }) {
  if (!message) return null;
  return <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-300 ring-1 ring-rose-500/20">{message}</p>;
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5">
      <span className="text-sm text-zinc-300">{label}</span>
      <Toggle checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">{children}</span>;
}

export function MemberForm({ member }: { member?: Member }) {
  const { dispatch } = useStore();
  const { closeModal, toast } = useUI();
  const [name, setName] = useState(member?.name ?? "");
  const [time, setTime] = useState(member?.time ?? "06:00");
  const [days, setDays] = useState<number[]>(member?.days ?? [0, 1, 2, 3, 4, 5, 6]);
  const [paymentDue, setPaymentDue] = useState(member?.paymentDue ?? false);
  const [error, setError] = useState("");

  const slot = SLOT_INFO[slotOf(time || "00:00")];

  const toggleDay = (value: number) => {
    setDays((prev) => {
      if (prev.includes(value)) return prev.length === 1 ? prev : prev.filter((d) => d !== value);
      return [...prev, value].sort((a, b) => a - b);
    });
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Enter the member's name.");
    if (!time) return setError("Pick a training time.");
    dispatch({
      type: "member/upsert",
      member: {
        id: member?.id ?? uid(),
        name: name.trim(),
        time,
        days,
        paymentDue,
        createdAt: member?.createdAt ?? Date.now(),
      },
    });
    toast(member ? "Member updated" : "Member added");
    closeModal();
  };

  const remove = () => {
    if (!member) return;
    dispatch({ type: "member/delete", id: member.id });
    toast("Member deleted");
    closeModal();
  };

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      <Field label="Member name">
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Rahul Sharma"
          className={inputClass}
          maxLength={60}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Training time" hint="Shown in 12-hour format">
          <input type="time" lang="en-IN" value={time} onChange={(e) => setTime(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Section">
          <div className="flex h-[42px] items-center rounded-xl border border-white/10 bg-white/[0.02] px-3 text-sm text-zinc-300">
            {slot.label}
            <span className="ml-2 truncate text-xs text-zinc-500">{slot.window}</span>
          </div>
        </Field>
      </div>
      <div className="flex flex-col gap-2">
        <SectionLabel>Training days</SectionLabel>
        <div className="flex flex-wrap gap-1.5">
          {DAY_CHIPS.map((d) => {
            const on = days.includes(d.value);
            return (
              <button
                key={d.value}
                type="button"
                aria-pressed={on}
                onClick={() => toggleDay(d.value)}
                className={cn(
                  "h-8 w-11 rounded-lg text-xs font-medium ring-1 ring-inset transition",
                  on ? "bg-accent/20 text-accent ring-accent/40" : "bg-white/[0.03] text-zinc-500 ring-white/10 hover:text-zinc-300",
                )}
              >
                {d.label}
              </button>
            );
          })}
        </div>
      </div>
      <ToggleRow label="Payment follow-up needed" checked={paymentDue} onChange={setPaymentDue} />
      <FormError message={error} />
      <FormFooter saveLabel={member ? "Save changes" : "Add member"} onDelete={member ? remove : undefined} />
    </form>
  );
}

export function ExMemberForm({ exMember }: { exMember?: ExMember }) {
  const { dispatch } = useStore();
  const { closeModal, toast } = useUI();
  const [name, setName] = useState(exMember?.name ?? "");
  const [leftOn, setLeftOn] = useState(exMember?.leftOn ?? "");
  const [followUpOn, setFollowUpOn] = useState(exMember?.followUpOn ?? "");
  const [status, setStatus] = useState<ExStatus>(exMember?.status ?? "follow_up");
  const [error, setError] = useState("");

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Enter the member's name.");
    dispatch({
      type: "exmember/upsert",
      exMember: {
        id: exMember?.id ?? uid(),
        name: name.trim(),
        leftOn: leftOn || null,
        status,
        followUpOn: followUpOn || null,
        lastContact: exMember?.lastContact ?? null,
        createdAt: exMember?.createdAt ?? Date.now(),
      },
    });
    toast(exMember ? "Ex-member updated" : "Ex-member saved");
    closeModal();
  };

  const remove = () => {
    if (!exMember) return;
    dispatch({ type: "exmember/delete", id: exMember.id });
    toast("Ex-member deleted");
    closeModal();
  };

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      <Field label="Name">
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Rahul Verma"
          className={inputClass}
          maxLength={60}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Left the gym on" hint="Optional">
          <input
            type="date"
            lang="en-IN"
            value={leftOn}
            onChange={(e) => setLeftOn(e.target.value)}
            className={cn(inputClass, "[color-scheme:dark]")}
          />
        </Field>
        <Field label="Next follow-up" hint="Optional">
          <input
            type="date"
            lang="en-IN"
            value={followUpOn}
            onChange={(e) => setFollowUpOn(e.target.value)}
            className={cn(inputClass, "[color-scheme:dark]")}
          />
        </Field>
      </div>
      <Field label="Follow-up status">
        <select value={status} onChange={(e) => setStatus(e.target.value as ExStatus)} className={inputClass}>
          {EX_STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value} className="bg-zinc-900 text-white">
              {o.label}
            </option>
          ))}
        </select>
      </Field>
      <FormError message={error} />
      <FormFooter saveLabel={exMember ? "Save changes" : "Save ex-member"} onDelete={exMember ? remove : undefined} />
    </form>
  );
}

export function NoteForm({ note }: { note?: Note }) {
  const { dispatch } = useStore();
  const { closeModal, toast } = useUI();
  const [title, setTitle] = useState(note?.title ?? "");
  const [body, setBody] = useState(note?.body ?? "");
  const [tag, setTag] = useState<NoteTag | null>(note?.tag ?? null);
  const [error, setError] = useState("");

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return setError("Write something in the note.");
    dispatch({
      type: "note/upsert",
      note: {
        id: note?.id ?? uid(),
        title: title.trim(),
        body: body.trim(),
        tag,
        createdAt: note?.createdAt ?? Date.now(),
        updatedAt: Date.now(),
      },
    });
    toast(note ? "Note saved" : "Note added");
    closeModal();
  };

  const remove = () => {
    if (!note) return;
    dispatch({ type: "note/delete", id: note.id });
    toast("Note deleted");
    closeModal();
  };

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      <Field label="Title (optional)">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Give it a name"
          className={inputClass}
          maxLength={80}
        />
      </Field>
      <Field label="Note">
        <textarea
          autoFocus
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write anything: member requirements, business ideas, reminders…"
          rows={7}
          maxLength={4000}
          className={cn(inputClass, "resize-y leading-relaxed")}
        />
      </Field>
      <div className="flex flex-col gap-2">
        <SectionLabel>Category</SectionLabel>
        <div className="flex flex-wrap gap-1.5">
          {NOTE_TAGS.map((t) => {
            const on = tag === t.value;
            return (
              <button
                key={t.value}
                type="button"
                aria-pressed={on}
                onClick={() => setTag(on ? null : t.value)}
                className={cn(
                  "h-7 rounded-full px-3 text-xs font-medium ring-1 ring-inset transition",
                  on ? "bg-accent/20 text-accent ring-accent/40" : "bg-white/[0.03] text-zinc-400 ring-white/10 hover:text-zinc-200",
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>
      <FormError message={error} />
      <FormFooter saveLabel={note ? "Save note" : "Add note"} onDelete={note ? remove : undefined} />
    </form>
  );
}
