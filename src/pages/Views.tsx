import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { useStore } from "../lib/store";
import { useUI } from "../lib/ui";
import { useToday } from "../lib/hooks";
import { sampleState, sanitize } from "../lib/storage";
import { formatDayLong } from "../lib/time";
import { TopBar } from "../components/TopBar";
import { MembersBoard } from "../components/MembersBoard";
import { NotesPanel } from "../components/NotesPanel";
import { Btn, Card, CardHeader, DeleteButton, Field, inputClass } from "../components/ui";

const PAGE = "animate-rise flex flex-col gap-3 xl:min-h-0 xl:flex-1";
// The focus timer has been removed. Browsers that used it may still hold its key, so reset clears it too.
const RETIRED_TIMER_KEY = "skydesk.timer.v1";

export function MembersView() {
  const [scope, setScope] = useState<"today" | "all">("today");
  const { key } = useToday();
  return (
    <div className={PAGE}>
      <TopBar title="Members" subtitle={`${formatDayLong(key)} · sorted by training time`} />
      <MembersBoard variant="page" scope={scope} onScopeChange={setScope} className="xl:min-h-0 xl:flex-1" />
    </div>
  );
}

export function NotesView() {
  return (
    <div className={PAGE}>
      <TopBar title="Quick notes" subtitle="Member requirements, business ideas, content ideas and reminders" />
      <NotesPanel variant="page" className="xl:min-h-0 xl:flex-1" />
    </div>
  );
}

export function SettingsView() {
  const { state, dispatch } = useStore();
  const { toast } = useUI();
  const { key } = useToday();
  const fileRef = useRef<HTMLInputElement>(null);
  const [coachName, setCoachName] = useState(state.coachName);

  const counts = [
    { label: "Members", value: state.members.length },
    { label: "Ex-members", value: state.exMembers.length },
    { label: "Notes", value: state.notes.length },
  ];

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sky-backup-${key}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Backup downloaded");
  };

  const importBackup = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      const valid = parsed && Array.isArray(parsed.members) && Array.isArray(parsed.notes);
      if (!valid) throw new Error("invalid");
      if (!window.confirm("Replace all current SKY data with this backup?")) return;
      dispatch({ type: "data/replace", state: sanitize(parsed) });
      toast("Backup restored");
    } catch {
      toast("That file is not a SKY backup");
    }
  };

  const loadSample = () => {
    if (!window.confirm("Replace current data with sample records? You can reset them any time.")) return;
    dispatch({ type: "data/replace", state: sampleState() });
    toast("Sample data loaded");
  };

  const resetAll = () => {
    dispatch({ type: "data/erase" });
    try {
      localStorage.removeItem(RETIRED_TIMER_KEY);
    } catch {
      // storage unavailable: nothing else to clear
    }
    toast("All data has been reset");
  };

  return (
    <div className={PAGE}>
      <TopBar title="Settings" subtitle="Profile, backups and data" />
      <div className="grid grid-cols-1 gap-3 xl:min-h-0 xl:flex-1 xl:grid-cols-2 xl:content-start xl:overflow-y-auto">
        <Card className="xl:self-start">
          <CardHeader title="Profile" />
          <form
            className="flex flex-col gap-4 px-4 pb-4"
            onSubmit={(e) => {
              e.preventDefault();
              dispatch({ type: "settings/coachName", name: coachName.trim() });
              toast("Profile saved");
            }}
          >
            <Field label="Coach name" hint="Shown in the dashboard greeting. Leave blank to skip it.">
              <input
                value={coachName}
                onChange={(e) => setCoachName(e.target.value)}
                placeholder="e.g. Arjun"
                maxLength={30}
                className={inputClass}
              />
            </Field>
            <div className="flex justify-end">
              <Btn type="submit" variant="primary" size="sm">
                Save profile
              </Btn>
            </div>
          </form>
        </Card>

        <Card className="xl:self-start">
          <CardHeader title="Your data" meta="Stored in this browser" />
          <div className="grid grid-cols-3 gap-2 px-4 pb-4">
            {counts.map((c) => (
              <div key={c.label} className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
                <p className="text-lg font-semibold tabular-nums text-white">{c.value}</p>
                <p className="text-[11px] text-zinc-500">{c.label}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2.5 border-t border-white/[0.07] px-4 py-4">
            <p className="text-xs leading-relaxed text-zinc-500">
              Data is saved automatically in this browser. Download a backup regularly, especially before switching devices or
              clearing browser data.
            </p>
            <div className="flex flex-wrap gap-2">
              <Btn variant="secondary" size="sm" onClick={exportBackup}>
                <Download className="h-3.5 w-3.5" />
                Export backup
              </Btn>
              <Btn variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
                <Upload className="h-3.5 w-3.5" />
                Import backup
              </Btn>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                aria-label="Choose backup file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void importBackup(file);
                }}
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.07] px-4 py-4">
            <Btn variant="secondary" size="sm" onClick={loadSample}>
              Load sample data
            </Btn>
          </div>
          <div className="flex flex-col gap-2.5 border-t border-white/[0.07] px-4 py-4">
            <p className="text-xs leading-relaxed text-zinc-500">
              Permanently deletes every member, ex-member and note, plus the coach name saved in this browser. Export a backup
              first.
            </p>
            <DeleteButton label="Reset all data" className="self-start" onConfirm={resetAll} />
          </div>
        </Card>

        <Card className="xl:self-start">
          <CardHeader title="Formats" />
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 px-4 pb-4 text-sm">
            <dt className="text-zinc-500">Timezone</dt>
            <dd className="text-zinc-200">Asia/Kolkata (IST)</dd>
            <dt className="text-zinc-500">Dates</dt>
            <dd className="text-zinc-200">DD/MM/YYYY</dd>
            <dt className="text-zinc-500">Times</dt>
            <dd className="text-zinc-200">12-hour with AM / PM</dd>
            <dt className="text-zinc-500">Storage</dt>
            <dd className="text-zinc-200">This browser (localStorage)</dd>
          </dl>
        </Card>
      </div>
    </div>
  );
}
