import { useEffect, useState } from "react";
import { todayInfo, type TodayInfo } from "./time";

// Tracks today's IST date/minute. Only re-renders when the date or minute actually changes.
export function useToday(): TodayInfo {
  const [info, setInfo] = useState<TodayInfo>(() => todayInfo());

  useEffect(() => {
    const id = window.setInterval(() => {
      const next = todayInfo();
      setInfo((prev) => (prev.key === next.key && prev.hm === next.hm ? prev : next));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  return info;
}

// Ticks once per second; used only by the live clock so the rest of the app is not re-rendered.
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

export type Route = "dashboard" | "members" | "notes" | "settings";

const ROUTES: Route[] = ["dashboard", "members", "notes", "settings"];

function parseRoute(): Route {
  const hash = window.location.hash.replace(/^#\/?/, "");
  return (ROUTES as string[]).includes(hash) ? (hash as Route) : "dashboard";
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(parseRoute);
  useEffect(() => {
    const onChange = () => setRoute(parseRoute());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
