// All date/time logic for SKY is pinned to Asia/Kolkata (IST).
// Display: DD/MM/YYYY and 12-hour clock. Internal keys: YYYY-MM-DD and HH:MM (24h, sortable).

export const TZ = "Asia/Kolkata";

export type Slot = "morning" | "afternoon" | "evening";

export const SLOTS: Slot[] = ["morning", "afternoon", "evening"];

export const SLOT_INFO: Record<Slot, { label: string; title: string; window: string; defaultTime: string }> = {
  morning: { label: "Morning", title: "MORNING MEMBERS", window: "Before 12 PM", defaultTime: "06:00" },
  afternoon: { label: "Afternoon", title: "AFTERNOON MEMBERS", window: "12 PM – 5 PM", defaultTime: "13:00" },
  evening: { label: "Evening", title: "EVENING MEMBERS", window: "5 PM onwards", defaultTime: "18:00" },
};

// Day order Monday -> Sunday, values are JS weekday numbers (0 = Sunday).
export const DAY_CHIPS: { value: number; label: string }[] = [
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
  { value: 0, label: "Sun" },
];

const WEEKDAY_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const partsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
  weekday: "short",
});

const WEEKDAY_SHORT_MAP: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

export interface ISTParts {
  y: number;
  m: number;
  d: number;
  h: number;
  mi: number;
  s: number;
  wd: number;
}

export function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function istParts(date: Date = new Date()): ISTParts {
  const map: Record<string, string> = {};
  for (const p of partsFormatter.formatToParts(date)) map[p.type] = p.value;
  let h = Number(map.hour);
  if (h === 24) h = 0; // some engines report midnight as 24 with hour12:false
  return {
    y: Number(map.year),
    m: Number(map.month),
    d: Number(map.day),
    h,
    mi: Number(map.minute),
    s: Number(map.second),
    wd: WEEKDAY_SHORT_MAP[map.weekday] ?? 0,
  };
}

export function dateKeyFromParts(p: { y: number; m: number; d: number }): string {
  return `${p.y}-${pad(p.m)}-${pad(p.d)}`;
}

export function dateKeyFromTs(ts: number): string {
  return dateKeyFromParts(istParts(new Date(ts)));
}

export interface TodayInfo {
  key: string; // YYYY-MM-DD in IST
  wd: number; // 0-6
  hm: string; // HH:MM in IST
  hour: number;
}

export function todayInfo(date: Date = new Date()): TodayInfo {
  const p = istParts(date);
  return { key: dateKeyFromParts(p), wd: p.wd, hm: `${pad(p.h)}:${pad(p.mi)}`, hour: p.h };
}

// Pure calendar arithmetic (no timezone dependence) on YYYY-MM-DD keys.
export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

export function weekdayOfKey(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function formatDMY(key: string): string {
  const [y, m, d] = key.split("-");
  return `${d}/${m}/${y}`;
}

export function formatDayLong(key: string): string {
  return `${WEEKDAY_LONG[weekdayOfKey(key)]}, ${formatDMY(key)}`;
}

export function formatTime12(hm: string): string {
  const [hStr, mStr] = hm.split(":");
  const h = Number(hStr);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${pad(h12)}:${mStr} ${period}`;
}

export function formatClock(date: Date): string {
  const p = istParts(date);
  const h12 = p.h % 12 === 0 ? 12 : p.h % 12;
  return `${pad(h12)}:${pad(p.mi)}:${pad(p.s)} ${p.h >= 12 ? "PM" : "AM"}`;
}

export function greetingFor(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function slotOf(hm: string): Slot {
  const h = Number(hm.split(":")[0]);
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}

// Moving a member to another slot keeps the time if it already fits, otherwise uses the slot default.
export function timeForSlot(currentHm: string, slot: Slot): string {
  return slotOf(currentHm) === slot ? currentHm : SLOT_INFO[slot].defaultTime;
}

export interface DueInfo {
  text: string;
  overdue: boolean;
}

export function dueInfo(dateKey: string | null, timeHm: string | null, today: TodayInfo): DueInfo | null {
  if (!dateKey) return null;
  const tomorrow = addDays(today.key, 1);
  let day: string;
  if (dateKey === today.key) day = "Today";
  else if (dateKey === tomorrow) day = "Tomorrow";
  else day = formatDMY(dateKey);
  const timePart = timeHm ? ` · ${formatTime12(timeHm)}` : "";
  const dueStamp = `${dateKey} ${timeHm ?? "23:59"}`;
  const nowStamp = `${today.key} ${today.hm}`;
  const overdue = dueStamp < nowStamp;
  return { text: `${day}${timePart}`, overdue };
}

export function nowLabelForLog(): string {
  return dateKeyFromParts(istParts());
}
