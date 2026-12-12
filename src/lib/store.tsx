import { createContext, useContext, useEffect, useReducer, useRef, type Dispatch, type ReactNode } from "react";
import type { Attendance, AppState, DayLog, ExMember, Member, Note } from "./types";
import { defaultState, emptyDay, loadState, sanitize, saveState, serializeState, STORAGE_KEY } from "./storage";

export type Action =
  | { type: "member/upsert"; member: Member }
  | { type: "member/patch"; id: string; patch: Partial<Member> }
  | { type: "member/delete"; id: string }
  | { type: "attendance/set"; date: string; memberId: string; status: Attendance }
  | { type: "exmember/upsert"; exMember: ExMember }
  | { type: "exmember/patch"; id: string; patch: Partial<ExMember> }
  | { type: "exmember/delete"; id: string }
  | { type: "note/upsert"; note: Note }
  | { type: "note/delete"; id: string }
  | { type: "settings/coachName"; name: string }
  | { type: "data/replace"; state: AppState }
  | { type: "data/erase" };

function upsertById<T extends { id: string }>(list: T[], item: T): T[] {
  return list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];
}

function withDay(state: AppState, date: string, edit: (day: DayLog) => DayLog): AppState {
  const current = state.logs[date] ?? emptyDay();
  return { ...state, logs: { ...state.logs, [date]: edit(current) } };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "member/upsert":
      return { ...state, members: upsertById(state.members, action.member) };
    case "member/patch":
      return { ...state, members: state.members.map((m) => (m.id === action.id ? { ...m, ...action.patch } : m)) };
    case "member/delete":
      return { ...state, members: state.members.filter((m) => m.id !== action.id) };
    case "attendance/set":
      return withDay(state, action.date, (day) => {
        const attendance = { ...day.attendance };
        if (action.status === "upcoming") delete attendance[action.memberId];
        else attendance[action.memberId] = action.status;
        return { ...day, attendance };
      });
    case "exmember/upsert":
      return { ...state, exMembers: upsertById(state.exMembers, action.exMember) };
    case "exmember/patch":
      return { ...state, exMembers: state.exMembers.map((e) => (e.id === action.id ? { ...e, ...action.patch } : e)) };
    case "exmember/delete":
      return { ...state, exMembers: state.exMembers.filter((e) => e.id !== action.id) };
    case "note/upsert":
      return { ...state, notes: upsertById(state.notes, action.note) };
    case "note/delete":
      return { ...state, notes: state.notes.filter((n) => n.id !== action.id) };
    case "settings/coachName":
      return { ...state, coachName: action.name };
    case "data/replace":
      return sanitize(action.state);
    case "data/erase":
      return defaultState();
    default:
      return state;
  }
}

interface StoreValue {
  state: AppState;
  dispatch: Dispatch<Action>;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const lastSaved = useRef<string>("");

  // Persist every change to localStorage so data survives refreshes and closing the browser.
  useEffect(() => {
    const json = serializeState(state);
    if (json !== lastSaved.current) {
      lastSaved.current = json;
      saveState(state, json);
    }
  }, [state]);

  // Keep several open tabs in sync so one tab never overwrites another tab's newer data.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue || e.newValue === lastSaved.current) return;
      try {
        lastSaved.current = e.newValue;
        dispatch({ type: "data/replace", state: sanitize(JSON.parse(e.newValue)) });
      } catch {
        // Ignore malformed external writes.
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
