export type Attendance = "upcoming" | "present" | "completed" | "absent";
export type NoteTag = "business" | "members" | "content" | "personal" | "important";
export type ExStatus = "follow_up" | "contacted" | "rejoined" | "not_interested";

export interface Member {
  id: string;
  name: string;
  time: string; // HH:MM (24h, internal)
  days: number[]; // 0 = Sun ... 6 = Sat
  paymentDue: boolean;
  createdAt: number;
}

// Former members. Their follow-up status stays until you change it.
export interface ExMember {
  id: string;
  name: string;
  leftOn: string | null; // YYYY-MM-DD
  status: ExStatus;
  followUpOn: string | null; // YYYY-MM-DD, next follow-up date
  lastContact: string | null; // YYYY-MM-DD
  createdAt: number;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  tag: NoteTag | null;
  createdAt: number;
  updatedAt: number;
}

// Per-day records. Keys are YYYY-MM-DD in IST so every new day starts fresh.
export interface DayLog {
  attendance: Record<string, Attendance>;
}

export interface AppState {
  version: 1;
  coachName: string;
  members: Member[];
  exMembers: ExMember[];
  notes: Note[];
  logs: Record<string, DayLog>;
}

export const ATTENDANCE_OPTIONS: { value: Attendance; label: string; tone: string }[] = [
  { value: "upcoming", label: "Upcoming", tone: "bg-white/[0.06] text-zinc-300 ring-white/10" },
  { value: "present", label: "Present", tone: "bg-accent/15 text-accent ring-accent/30" },
  { value: "completed", label: "Completed", tone: "bg-emerald-400/12 text-emerald-300 ring-emerald-400/25" },
  { value: "absent", label: "Absent", tone: "bg-rose-500/12 text-rose-300 ring-rose-500/25" },
];

export const EX_STATUS_OPTIONS: { value: ExStatus; label: string; tone: string }[] = [
  { value: "follow_up", label: "Follow up", tone: "bg-amber-400/12 text-amber-300 ring-amber-400/25" },
  { value: "contacted", label: "Contacted", tone: "bg-sky-400/12 text-sky-300 ring-sky-400/25" },
  { value: "rejoined", label: "Rejoined", tone: "bg-emerald-400/12 text-emerald-300 ring-emerald-400/25" },
  { value: "not_interested", label: "Not interested", tone: "bg-white/[0.06] text-zinc-400 ring-white/10" },
];

export const NOTE_TAGS: { value: NoteTag; label: string }[] = [
  { value: "business", label: "Business" },
  { value: "members", label: "Members" },
  { value: "content", label: "Content" },
  { value: "personal", label: "Personal" },
  { value: "important", label: "Important" },
];
