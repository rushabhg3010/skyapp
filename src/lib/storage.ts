import type { AppState, DayLog, ExMember, Member, Note } from "./types";
import { addDays, todayInfo } from "./time";

export const STORAGE_KEY = "skydesk.v1";
const KEEP_LOG_DAYS = 45;

export function uid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function emptyDay(): DayLog {
  return { attendance: {} };
}

export function defaultState(): AppState {
  return { version: 1, coachName: "", members: [], exMembers: [], notes: [], logs: {} };
}

// Normalises any stored or imported payload into a valid AppState and trims old day logs.
export function sanitize(raw: unknown): AppState {
  const base = defaultState();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<AppState>;
  const cutoff = addDays(todayInfo().key, -KEEP_LOG_DAYS);
  const logs: Record<string, DayLog> = {};
  if (r.logs && typeof r.logs === "object") {
    for (const [key, value] of Object.entries(r.logs)) {
      if (key >= cutoff && value) logs[key] = { attendance: value.attendance ?? {} };
    }
  }
  return {
    version: 1,
    coachName: typeof r.coachName === "string" ? r.coachName : base.coachName,
    members: Array.isArray(r.members) ? (r.members as Member[]) : [],
    exMembers: Array.isArray(r.exMembers) ? (r.exMembers as ExMember[]) : [],
    notes: Array.isArray(r.notes) ? (r.notes as Note[]) : [],
    logs,
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return sanitize(JSON.parse(raw));
  } catch {
    return defaultState();
  }
}

export function serializeState(state: AppState): string {
  return JSON.stringify(state);
}

export function saveState(state: AppState, json: string = serializeState(state)): void {
  try {
    localStorage.setItem(STORAGE_KEY, json);
  } catch {
    // Storage full or unavailable: the app keeps working in memory.
  }
}

export function sampleState(): AppState {
  const now = Date.now();
  const t = todayInfo();
  const every = [0, 1, 2, 3, 4, 5, 6];
  const members: Member[] = [
    { id: uid(), name: "Arjun Mehta", time: "05:30", days: every, paymentDue: false, createdAt: now },
    { id: uid(), name: "Sneha Rao", time: "06:30", days: [1, 2, 3, 4, 5], paymentDue: true, createdAt: now },
    { id: uid(), name: "Kabir Singh", time: "07:00", days: [1, 3, 5], paymentDue: false, createdAt: now },
    { id: uid(), name: "Ananya Iyer", time: "12:30", days: [1, 2, 3, 4, 5, 6], paymentDue: false, createdAt: now },
    { id: uid(), name: "Rohan Das", time: "13:30", days: every, paymentDue: false, createdAt: now },
    { id: uid(), name: "Meera Joshi", time: "18:00", days: [1, 2, 3, 4, 5], paymentDue: false, createdAt: now },
    { id: uid(), name: "Vikram Patel", time: "18:30", days: [0, 2, 4, 6], paymentDue: true, createdAt: now },
    { id: uid(), name: "Ishaan Kapoor", time: "19:30", days: [1, 2, 3, 4, 5, 6], paymentDue: false, createdAt: now },
  ];
  const exMembers: ExMember[] = [
    { id: uid(), name: "Rahul Verma", leftOn: addDays(t.key, -40), status: "follow_up", followUpOn: addDays(t.key, -1), lastContact: null, createdAt: now },
    { id: uid(), name: "Pooja Kulkarni", leftOn: addDays(t.key, -90), status: "contacted", followUpOn: addDays(t.key, 5), lastContact: addDays(t.key, -2), createdAt: now },
    { id: uid(), name: "Nikhil Rao", leftOn: null, status: "rejoined", followUpOn: null, lastContact: addDays(t.key, -10), createdAt: now },
  ];
  const notes: Note[] = [
    { id: uid(), title: "Kabir - shoulder rehab", body: "Add band pull-aparts to warm-up for 3 weeks before pressing volume goes up.", tag: "members", createdAt: now, updatedAt: now },
    { id: uid(), title: "Reel idea", body: "3 mistakes new members make with Olympic lifts. Film the wall-ball counter-example.", tag: "content", createdAt: now, updatedAt: now },
  ];
  return { ...defaultState(), members, exMembers, notes };
}
