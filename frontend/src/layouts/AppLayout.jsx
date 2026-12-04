import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Landmark, LayoutDashboard, ArrowLeftRight, Plus, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Button from "../components/common/Button";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/transactions", label: "Ledger", icon: ArrowLeftRight },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await logout();
    toast("Signed out", "info");
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="sticky top-0 z-30 border-b border-hairline bg-paper/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <NavLink to="/dashboard" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-deep text-paper">
                <Landmark className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-base font-bold tracking-tight">FinTrack</span>
            </NavLink>

            <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-subtle text-ink font-semibold"
                        : "text-muted hover:text-ink hover:bg-subtle/60"
                    }`
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Button
              variant="accent"
              size="sm"
              onClick={() => navigate("/transactions/new")}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Record entry
            </Button>

            <div className="h-5 w-px bg-hairline" aria-hidden="true" />

            <span className="text-xs font-medium text-muted">{user?.name}</span>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              loading={loggingOut}
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden lg:inline">Sign out</span>
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="md:hidden rounded-lg p-2 text-ink hover:bg-subtle cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-hairline bg-paper px-4 py-4 space-y-3">
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive ? "bg-subtle text-ink font-semibold" : "text-muted"
                    }`
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </NavLink>
              ))}
            </nav>
            <div className="pt-2 border-t border-hairline flex items-center justify-between gap-3">
              <Button
                variant="accent"
                size="sm"
                className="flex-1"
                onClick={() => {
                  setMobileOpen(false);
                  navigate("/transactions/new");
                }}
              >
                <Plus className="h-4 w-4" />
                Record entry
              </Button>
              <Button variant="secondary" size="sm" onClick={handleLogout} loading={loggingOut}>
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
