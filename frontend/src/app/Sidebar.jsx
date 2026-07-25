import { NavLink } from "react-router-dom";
import clsx from "clsx";
import {
  LayoutDashboard,
  Upload,
  History,
  User,
  ShieldCheck,
  ChevronsLeft,
  ChevronsRight,
  LogOut,
  X,
} from "lucide-react";
import { useUIStore } from "../store/uiStore";
import { useAuthStore } from "../store/authStore";
import { useAuth } from "../features/auth/hooks/useAuth";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/upload", label: "New Analysis", icon: Upload },
  { to: "/history", label: "History", icon: History },
];

export default function Sidebar() {
  const { isSidebarOpen, toggleSidebar, isMobileSidebarOpen, closeMobileSidebar } = useUIStore();
  const { user } = useAuthStore();
  const { logout } = useAuth();

  return (
    <>
      {/* Backdrop — mobile/tablet only, closes the drawer on tap */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={closeMobileSidebar}
          aria-hidden="true"
        />
      )}

      <aside
        className={clsx(
          "flex flex-col h-screen bg-base-surface border-r border-base-border transition-all duration-200",
          // Mobile/tablet: fixed off-canvas drawer, slides in from the left
          "fixed inset-y-0 left-0 z-50 w-72",
          isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full",
          // Desktop (lg+): persistent, collapsible, back in normal flow
          "lg:sticky lg:top-0 lg:z-auto lg:translate-x-0",
          isSidebarOpen ? "lg:w-64" : "lg:w-[72px]"
        )}
      >
        <div className="flex items-center gap-2.5 px-4 h-16 border-b border-base-border shrink-0">
          <div className="h-8 w-8 rounded-lg bg-brand-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="h-4.5 w-4.5 text-white" />
          </div>
          <span
            className={clsx(
              "font-semibold text-ink text-sm whitespace-nowrap",
              !isSidebarOpen && "lg:hidden"
            )}
          >
            M4HDeepGuard
          </span>
          <button
            onClick={closeMobileSidebar}
            className="ml-auto h-8 w-8 rounded-lg flex items-center justify-center text-ink-muted hover:bg-veil/5 lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeMobileSidebar}
              className={({ isActive }) =>
                clsx(
                  "flex items-center gap-3 rounded-xl px-3 h-10 text-sm font-medium transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400",
                  isActive
                    ? "bg-brand-600/15 text-brand-300"
                    : "text-ink-muted hover:text-ink hover:bg-veil/5"
                )
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span className={clsx(!isSidebarOpen && "lg:hidden")}>{label}</span>
            </NavLink>
          ))}

          {user?.role === "admin" && (
            <NavLink
              to="/admin"
              onClick={closeMobileSidebar}
              className={({ isActive }) =>
                clsx(
                  "flex items-center gap-3 rounded-xl px-3 h-10 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-brand-600/15 text-brand-300"
                    : "text-ink-muted hover:text-ink hover:bg-veil/5"
                )
              }
            >
              <ShieldCheck className="h-4.5 w-4.5 shrink-0" />
              <span className={clsx(!isSidebarOpen && "lg:hidden")}>Admin Panel</span>
            </NavLink>
          )}
        </nav>

        <div className="border-t border-base-border p-3 space-y-1">
          <NavLink
            to="/profile"
            onClick={closeMobileSidebar}
            className={({ isActive }) =>
              clsx(
                "flex items-center gap-3 rounded-xl px-3 h-10 text-sm font-medium transition-colors",
                isActive ? "bg-brand-600/15 text-brand-300" : "text-ink-muted hover:text-ink hover:bg-veil/5"
              )
            }
          >
            <User className="h-4.5 w-4.5 shrink-0" />
            <span className={clsx("truncate", !isSidebarOpen && "lg:hidden")}>
              {user?.fullName || "Profile"}
            </span>
          </NavLink>

          <button
            onClick={() => logout()}
            className="flex items-center gap-3 rounded-xl px-3 h-10 text-sm font-medium text-ink-muted hover:text-danger hover:bg-danger/10 transition-colors w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          >
            <LogOut className="h-4.5 w-4.5 shrink-0" />
            <span className={clsx(!isSidebarOpen && "lg:hidden")}>Log out</span>
          </button>

          <button
            onClick={toggleSidebar}
            className="hidden lg:flex items-center gap-3 rounded-xl px-3 h-10 text-sm font-medium text-ink-faint hover:text-ink hover:bg-veil/5 transition-colors w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
            aria-label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            {isSidebarOpen ? (
              <ChevronsLeft className="h-4.5 w-4.5 shrink-0" />
            ) : (
              <ChevronsRight className="h-4.5 w-4.5 shrink-0" />
            )}
            {isSidebarOpen && <span>Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
