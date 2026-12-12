import { useRoute } from "./lib/hooks";
import { StoreProvider } from "./lib/store";
import { UIProvider } from "./lib/ui";
import { BottomNav, Sidebar } from "./components/Sidebar";
import { ModalHost } from "./components/ModalHost";
import Dashboard from "./pages/Dashboard";
import { MembersView, NotesView, SettingsView } from "./pages/Views";

function Shell() {
  const route = useRoute();

  let page;
  switch (route) {
    case "members":
      page = <MembersView />;
      break;
    case "notes":
      page = <NotesView />;
      break;
    case "settings":
      page = <SettingsView />;
      break;
    default:
      page = <Dashboard />;
  }

  return (
    <div className="app-bg flex h-dvh overflow-hidden text-white antialiased">
      <Sidebar route={route} />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* key remounts the scroll area on every page change, so each page opens at the top */}
        <main key={route} className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-24 pt-3 sm:px-5 sm:pt-4 md:pb-6 xl:overflow-hidden xl:px-6 xl:pb-5 xl:pt-4">
          {page}
        </main>
      </div>
      <BottomNav route={route} />
      <ModalHost />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <UIProvider>
        <Shell />
      </UIProvider>
    </StoreProvider>
  );
}
