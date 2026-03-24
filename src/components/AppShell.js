import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { Button } from "./ui";
import ThemeToggle from "./ThemeToggle";

function Icon({ name }) {
  const cls = "h-4 w-4";
  if (name === "dashboard")
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 13h8V3H3v10Z" />
        <path d="M13 21h8V11h-8v10Z" />
        <path d="M13 3h8v6h-8V3Z" />
        <path d="M3 17h8v4H3v-4Z" />
      </svg>
    );
  if (name === "transactions")
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M7 7h10" />
        <path d="M7 12h10" />
        <path d="M7 17h10" />
        <path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      </svg>
    );
  if (name === "analytics")
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 19V5" />
        <path d="M8 19v-7" />
        <path d="M12 19v-4" />
        <path d="M16 19v-10" />
        <path d="M20 19v-13" />
      </svg>
    );
  if (name === "budget")
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2v20" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    );
  if (name === "profile")
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21a8 8 0 1 0-16 0" />
        <path d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
      </svg>
    );
  if (name === "settings")
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
        <path d="M19.4 15a7.9 7.9 0 0 0 .1-2l2-1.2-2-3.5-2.3.6a8.7 8.7 0 0 0-1.7-1l-.3-2.4H9l-.3 2.4a8.7 8.7 0 0 0-1.7 1L4.7 8.3l-2 3.5 2 1.2a7.9 7.9 0 0 0 .1 2l-2 1.2 2 3.5 2.3-.6c.5.4 1.1.8 1.7 1l.3 2.4h6l.3-2.4c.6-.2 1.2-.6 1.7-1l2.3.6 2-3.5-2-1.2Z" />
      </svg>
    );
  return null;
}

function NavLink({ href, label, icon }) {
  const router = useRouter();
  const active = router.pathname === href;
  return (
    <Link
      href={href}
      className={[
        "flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition",
        active
          ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
          : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900/60",
      ].join(" ")}
    >
      <span className="opacity-90">{icon ? <Icon name={icon} /> : null}</span>
      {label}
    </Link>
  );
}

export default function AppShell({ user, onLogout, children }) {
  useEffect(() => {
    function onKeyDown(e) {
      const enabled = user?.settings?.productivity?.shortcutCtrlE ?? true;
      if (!enabled) return;
      if ((e.ctrlKey || e.metaKey) && String(e.key || "").toLowerCase() === "e") {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("spendmeter:add-expense"));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [user]);

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        <aside className="hidden w-64 shrink-0 md:block">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mb-4">
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">SpendMeter</div>
              <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{user ? user.email : "Signed out"}</div>
            </div>
            <nav className="space-y-1">
              <NavLink href="/dashboard" label="Dashboard" icon="dashboard" />
              <NavLink href="/transactions" label="Transactions" icon="transactions" />
              <NavLink href="/analytics" label="Analytics" icon="analytics" />
              <NavLink href="/budget" label="Budget" icon="budget" />
              <NavLink href="/profile" label="Profile" icon="profile" />
              <NavLink href="/settings" label="Settings" icon="settings" />
            </nav>
            <div className="mt-4 flex items-center justify-between gap-2">
              <ThemeToggle />
              <div className="w-24">
                <Button variant="secondary" onClick={onLogout}>
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mb-4 flex items-center justify-between gap-4 md:hidden">
            <div>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">SpendMeter</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">{user ? user.email : ""}</div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <div className="w-24">
                <Button variant="secondary" onClick={onLogout}>
                  Logout
                </Button>
              </div>
            </div>
          </div>

          <div className="mb-4 hidden items-center justify-between gap-4 md:flex">
            <div>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">SpendMeter</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">{user ? `Signed in as ${user.email}` : ""}</div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <div className="w-24">
                <Button variant="secondary" onClick={onLogout}>
                  Logout
                </Button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

