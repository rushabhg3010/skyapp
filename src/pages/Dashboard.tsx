import { useStore } from "../lib/store";
import { useToday } from "../lib/hooks";
import { formatDayLong, greetingFor } from "../lib/time";
import { TopBar } from "../components/TopBar";
import { BusinessTracker } from "../components/BusinessTracker";
import { MembersBoard } from "../components/MembersBoard";
import { ExMembersPanel } from "../components/ExMembersPanel";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function Dashboard() {
  const { state } = useStore();
  const { key, wd, hour } = useToday();

  const membersToday = state.members.filter((m) => m.days.includes(wd)).length;
  const exFollowUps = state.exMembers.filter((e) => e.status === "follow_up").length;
  const name = state.coachName.trim();

  // The coach's name gets a white-to-blue gradient in the greeting.
  const title = (
    <>
      {greetingFor(hour)}
      {name && (
        <>
          , <span className="text-gradient bg-linear-to-r from-white to-accent">{name}</span>
        </>
      )}
    </>
  );

  // The two counts live on the date line, which leaves the middle of the header free for the clock.
  const subtitle = `${formatDayLong(key)} · ${plural(membersToday, "member", "members")} today · ${plural(
    exFollowUps,
    "ex-member",
    "ex-members",
  )} to follow up`;

  // Desktop: one screen with no page scroll. Today's members fill the space, ex-members sit below.
  return (
    <div className="animate-rise flex flex-col gap-3 xl:min-h-0 xl:flex-1">
      <TopBar title={title} subtitle={subtitle} />
      <BusinessTracker />
      <MembersBoard variant="dash" scope="today" />
      <ExMembersPanel />
    </div>
  );
}
