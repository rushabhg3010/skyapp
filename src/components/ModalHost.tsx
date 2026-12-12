import { useEffect, type ReactNode } from "react";
import { Flag, NotebookPen, Users, X, type LucideIcon } from "lucide-react";
import { useUI, type ModalState } from "../lib/ui";
import { ExMemberForm, MemberForm, NoteForm } from "./Forms";
import { IconBtn } from "./ui";

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 animate-[fade_150ms_ease-out] bg-black/75" onClick={onClose} />
      <div className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#0c0c0f] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] sm:max-w-lg sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
          <h2 className="text-base font-semibold tracking-tight text-white">{title}</h2>
          <IconBtn label="Close" onClick={onClose}>
            <X className="h-4 w-4" />
          </IconBtn>
        </div>
        <div className="overflow-y-auto px-5 py-5">{children}</div>
      </div>
    </div>
  );
}

function titleFor(modal: Exclude<ModalState, null>): string {
  switch (modal.kind) {
    case "quick":
      return "Quick add";
    case "member":
      return modal.member ? "Edit member" : "New member";
    case "exmember":
      return modal.exMember ? "Edit ex-member" : "New ex-member";
    case "note":
      return modal.note ? "Edit note" : "New note";
  }
}

function QuickAdd() {
  const { openModal } = useUI();
  const options: { label: string; hint: string; icon: LucideIcon; open: () => void }[] = [
    { label: "New member", hint: "Add to a morning, afternoon or evening slot", icon: Users, open: () => openModal({ kind: "member" }) },
    { label: "New ex-member", hint: "Keep a former member's follow-up on track", icon: Flag, open: () => openModal({ kind: "exmember" }) },
    { label: "New note", hint: "Ideas, reminders, member requirements", icon: NotebookPen, open: () => openModal({ kind: "note" }) },
  ];
  return (
    <div className="grid grid-cols-1 gap-2">
      {options.map((o) => (
        <button
          key={o.label}
          type="button"
          onClick={o.open}
          className="group flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4 text-left transition hover:border-accent/50 hover:bg-accent/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent/15 text-accent ring-1 ring-accent/25">
            <o.icon className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-medium text-white">{o.label}</span>
            <span className="mt-0.5 block text-xs text-zinc-500">{o.hint}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

export function ModalHost() {
  const { modal, closeModal, toastText } = useUI();
  return (
    <>
      {modal && (
        <Modal title={titleFor(modal)} onClose={closeModal}>
          {modal.kind === "quick" && <QuickAdd />}
          {modal.kind === "member" && <MemberForm key={modal.member?.id ?? "new"} member={modal.member} />}
          {modal.kind === "exmember" && <ExMemberForm key={modal.exMember?.id ?? "new"} exMember={modal.exMember} />}
          {modal.kind === "note" && <NoteForm key={modal.note?.id ?? "new"} note={modal.note} />}
        </Modal>
      )}
      {toastText && (
        <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex justify-center px-4 md:bottom-6">
          <div className="rounded-full border border-white/10 bg-[#17171c] px-4 py-2 text-sm text-white shadow-2xl">{toastText}</div>
        </div>
      )}
    </>
  );
}
