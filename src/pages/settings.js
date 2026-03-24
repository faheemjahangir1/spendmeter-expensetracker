import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import AppShell from "@/components/AppShell";
import ThemeToggle from "@/components/ThemeToggle";
import { Alert, Button } from "@/components/ui";
import { apiFetch } from "@/lib/api";
import { clearToken, getToken, setToken } from "@/lib/auth";
import { useToast } from "@/components/Toast";

function downloadBlob(blob, filename) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function SettingsPage() {
  const router = useRouter();
  const toast = useToast();
  const [booting, setBooting] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);

  const [saving, setSaving] = useState(false);

  const [dashboardLayout, setDashboardLayout] = useState("default");
  const [compactMode, setCompactMode] = useState(false);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);

  const [widgets, setWidgets] = useState({
    healthScore: true,
    savingsGoals: true,
    spendingHeatmap: true,
    recentTransactions: true,
  });

  const [alerts, setAlerts] = useState({
    spendingAlerts: true,
    budgetWarnings: true,
    weeklyReports: false,
    savingsMilestones: true,
    emailNotifications: false,
  });

  const [productivity, setProductivity] = useState({
    shortcutCtrlE: true,
    quickExpenseEntry: true,
    autoCategorize: false,
  });

  const tokenFromQuery = useMemo(() => {
    const t = router.query?.token;
    return typeof t === "string" ? t : null;
  }, [router.query]);

  useEffect(() => {
    async function boot() {
      try {
        setError("");
        if (tokenFromQuery) {
          setToken(tokenFromQuery);
          router.replace("/settings", undefined, { shallow: true });
        }
        const isLoggedIn = localStorage.getItem("isLoggedIn");
        if (!isLoggedIn || isLoggedIn !== "true") {
          clearToken();
          router.replace("/login");
          return;
        }
        const token = tokenFromQuery || getToken();
        const data = await apiFetch("/api/profile", { auth: true });
        setUser(data.user);
        const s = data.user?.settings || {};
        setDashboardLayout(s.appearance?.dashboardLayout || "default");
        setCompactMode(Boolean(s.appearance?.compactMode ?? false));
        setAnimationsEnabled(Boolean(s.appearance?.animationsEnabled ?? true));
        setWidgets({
          healthScore: Boolean(s.dashboardWidgets?.healthScore ?? true),
          savingsGoals: Boolean(s.dashboardWidgets?.savingsGoals ?? true),
          spendingHeatmap: Boolean(s.dashboardWidgets?.spendingHeatmap ?? true),
          recentTransactions: Boolean(s.dashboardWidgets?.recentTransactions ?? true),
        });
        setAlerts({
          spendingAlerts: Boolean(s.notifications?.spendingAlerts ?? true),
          budgetWarnings: Boolean(s.notifications?.budgetWarnings ?? true),
          weeklyReports: Boolean(s.notifications?.weeklyReports ?? false),
          savingsMilestones: Boolean(s.notifications?.savingsMilestones ?? true),
          emailNotifications: Boolean(s.notifications?.emailNotifications ?? false),
        });
        setProductivity({
          shortcutCtrlE: Boolean(s.productivity?.shortcutCtrlE ?? true),
          quickExpenseEntry: Boolean(s.productivity?.quickExpenseEntry ?? true),
          autoCategorize: Boolean(s.productivity?.autoCategorize ?? false),
        });
      } catch (e) {
        clearToken();
        setError(e.message || "Failed to load settings");
      } finally {
        setBooting(false);
      }
    }
    if (!router.isReady) return;
    boot();
  }, [router, tokenFromQuery]);

  function logout() {
    clearToken();
    router.push("/login");
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const body = {
        settings: {
          appearance: { dashboardLayout, compactMode, animationsEnabled },
          dashboardWidgets: widgets,
          notifications: alerts,
          productivity,
        },
      };
      const res = await apiFetch("/api/profile", { method: "PATCH", auth: true, body });
      setUser(res.user);
      toast.push("Settings saved.", { tone: "success" });
    } catch (e) {
      setError(e.message || "Save failed");
      toast.push(e.message || "Save failed", { tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  function resetDemoData() {
    if (confirm("Are you sure you want to delete all transactions and reset demo data?")) {
      localStorage.removeItem("transactions");
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new Event("local-data-updated"));
      toast.push("Demo data reset successfully.", { tone: "success" });
    }
  }

  function Toggle({ label, description, value, onChange }) {
    return (
      <div className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/30">
        <div className="min-w-0 pr-3">
          <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{label}</div>
          {description ? <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{description}</div> : null}
        </div>
        <button
          type="button"
          onClick={() => onChange(!value)}
          className={[
            "h-9 w-16 rounded-full border transition",
            value ? "border-emerald-500/40 bg-emerald-500/20" : "border-zinc-300 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900",
          ].join(" ")}
        >
          <span
            className={[
              "block h-7 w-7 translate-x-1 rounded-full bg-white shadow-sm transition",
              value ? "translate-x-8 bg-emerald-500" : "bg-zinc-400 dark:bg-zinc-600",
            ].join(" ")}
          />
        </button>
      </div>
    );
  }

  return (
    <AppShell user={user} onLogout={logout}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Settings</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">Customize your SpendMeter experience.</p>
        </div>
        <div className="w-36">
          <Button onClick={save} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {booting ? <div className="text-sm text-zinc-600 dark:text-zinc-300">Loading...</div> : null}
        {error ? <Alert>{error}</Alert> : null}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Appearance</div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">Theme</div>
                <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Light / Dark / System</div>
              </div>
              <ThemeToggle />
            </div>
            <div className="mt-4">
              <label className="block">
                <div className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Dashboard layout</div>
                <select
                  className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-zinc-50"
                  value={dashboardLayout}
                  onChange={(e) => setDashboardLayout(e.target.value)}
                >
                  <option value="default">Default</option>
                  <option value="compact">Compact</option>
                  <option value="spacious">Spacious</option>
                </select>
              </label>
            </div>
            <div className="mt-4 space-y-3">
              <Toggle label="Compact mode" description="Tighter spacing across dashboard widgets." value={compactMode} onChange={setCompactMode} />
              <Toggle label="Animations" description="Enable smooth transitions and micro-interactions." value={animationsEnabled} onChange={setAnimationsEnabled} />
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Dashboard customization</div>
            <div className="mt-4 space-y-3">
              <Toggle label="Financial Health Score" value={widgets.healthScore} onChange={(v) => setWidgets((s) => ({ ...s, healthScore: v }))} />
              <Toggle label="Savings Goals" value={widgets.savingsGoals} onChange={(v) => setWidgets((s) => ({ ...s, savingsGoals: v }))} />
              <Toggle label="Spending Heatmap" value={widgets.spendingHeatmap} onChange={(v) => setWidgets((s) => ({ ...s, spendingHeatmap: v }))} />
              <Toggle label="Recent Transactions" value={widgets.recentTransactions} onChange={(v) => setWidgets((s) => ({ ...s, recentTransactions: v }))} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Notifications</div>
            <div className="mt-4 space-y-3">
              <Toggle label="Spending alerts" description="Smart alerts when spending spikes." value={alerts.spendingAlerts} onChange={(v) => setAlerts((s) => ({ ...s, spendingAlerts: v }))} />
              <Toggle label="Budget warnings" description="Warn when budget usage is high." value={alerts.budgetWarnings} onChange={(v) => setAlerts((s) => ({ ...s, budgetWarnings: v }))} />
              <Toggle label="Weekly finance reports" description="Weekly summary insights (in-app)." value={alerts.weeklyReports} onChange={(v) => setAlerts((s) => ({ ...s, weeklyReports: v }))} />
              <Toggle label="Savings milestones" description="Notify when you hit savings goal milestones." value={alerts.savingsMilestones} onChange={(v) => setAlerts((s) => ({ ...s, savingsMilestones: v }))} />
              <Toggle label="Email notifications" description="Optional email delivery (toggle only)." value={alerts.emailNotifications} onChange={(v) => setAlerts((s) => ({ ...s, emailNotifications: v }))} />
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Productivity</div>
            <div className="mt-4 space-y-3">
              <Toggle label="Keyboard shortcut (Ctrl + E)" description="Open Add Expense modal quickly." value={productivity.shortcutCtrlE} onChange={(v) => setProductivity((s) => ({ ...s, shortcutCtrlE: v }))} />
              <Toggle label="Quick expense entry" description="Prefer expense modal defaults for fast entry." value={productivity.quickExpenseEntry} onChange={(v) => setProductivity((s) => ({ ...s, quickExpenseEntry: v }))} />
              <Toggle label="Auto-categorize" description="Suggest categories based on past notes/merchants (toggle only)." value={productivity.autoCategorize} onChange={(v) => setProductivity((s) => ({ ...s, autoCategorize: v }))} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Data tools</div>
            <div className="mt-4 grid grid-cols-1 gap-3">
              <Button
                variant="danger"
                onClick={resetDemoData}
              >
                Reset Demo Data (Clear Transactions)
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Moved to Profile</div>
            <div className="mt-3 text-sm text-zinc-600 dark:text-zinc-300">
              Account info, email/password, country, and currency are now managed in <span className="font-medium text-zinc-900 dark:text-zinc-50">Profile</span>.
            </div>
            <div className="mt-4 w-40">
              <Button variant="secondary" onClick={() => router.push("/profile")}>
                Open Profile
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
