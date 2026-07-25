import { useLocation, Link } from "react-router-dom";
import { Bell, Plus, Search, Menu } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import Button from "../components/ui/Button";
import { api } from "../services/apiClient";
import { useUIStore } from "../store/uiStore";

const PAGE_TITLES = {
  "/dashboard": "Dashboard",
  "/upload": "New Analysis",
  "/history": "Analysis History",
  "/profile": "Profile & Settings",
  "/admin": "Admin Panel",
};

export default function Topbar() {
  const location = useLocation();
  const { toggleCommandPalette, toggleMobileSidebar } = useUIStore();
  const title =
    PAGE_TITLES[location.pathname] ||
    (location.pathname.startsWith("/analysis") ? "Analysis Result" : "M4HDeepGuard");

  const { data } = useQuery({
    queryKey: ["notifications", "unread"],
    queryFn: () => api.get("/profile/notifications?unreadOnly=true").then((r) => r.data.notifications),
    refetchInterval: 20000,
  });

  const unreadCount = data?.length || 0;

  return (
    <header className="h-16 border-b border-base-border bg-base/80 backdrop-blur sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={toggleMobileSidebar}
          className="h-9 w-9 shrink-0 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink hover:bg-veil/5 transition-colors lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-base sm:text-lg font-semibold text-ink truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          onClick={toggleCommandPalette}
          className="hidden md:flex items-center gap-2 h-9 px-3 rounded-xl border border-base-border bg-base-surface text-sm text-ink-faint hover:text-ink hover:border-veil/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Search</span>
          <kbd className="text-[10px] border border-base-border rounded px-1 ml-2">⌘K</kbd>
        </button>

        <button
          className="relative h-9 w-9 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink hover:bg-veil/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          aria-label="Notifications"
        >
          <Bell className="h-4.5 w-4.5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-danger" />
          )}
        </button>

        <div className="hidden sm:block">
          <ThemeToggle />
        </div>

        <Button as={Link} to="/upload" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
          <span className="hidden sm:inline">New Analysis</span>
        </Button>
      </div>
    </header>
  );
}
