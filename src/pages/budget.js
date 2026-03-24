import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import AppShell from "@/components/AppShell";
import { Alert, Button, TextInput } from "@/components/ui";
import { apiFetch } from "@/lib/api";
import { clearToken, getToken } from "@/lib/auth";
import { useToast } from "@/components/Toast";

const CATS = ["food", "transport", "shopping", "bills", "health", "entertainment", "other"];

function money(n, currency = "USD") {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(Number(n || 0));
  } catch {
    return `$${Number(n || 0).toFixed(2)}`;
  }
}

export default function BudgetPage() {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [currency, setCurrency] = useState("INR");

  const [budgetMonthly, setBudgetMonthly] = useState("");
  const [categoryBudgets, setCategoryBudgets] = useState({});

  const loadData = () => {
    // Load transactions
    const data = JSON.parse(localStorage.getItem("transactions")) || [];
    setTransactions(data);

    // Load profile/settings
    const profile = JSON.parse(localStorage.getItem("profile")) || {};
    if (profile.currency) setCurrency(profile.currency);
    
    // In this local-first version, we store budget in profile too
    setBudgetMonthly(profile.budgetMonthly === null || profile.budgetMonthly === undefined ? "" : String(profile.budgetMonthly));
    setCategoryBudgets(profile.categoryBudgets || {});
  };

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (isLoggedIn !== "true") {
      router.replace("/login");
      return;
    }
    const savedUserStr = localStorage.getItem("user");
    if (savedUserStr) setUser(JSON.parse(savedUserStr));

    loadData();
    const handleStorage = () => loadData();
    window.addEventListener("storage", handleStorage);
    setLoading(false);
    return () => window.removeEventListener("storage", handleStorage);
  }, [router]);

  // Calculate current month totals
  const categoryTotals = useMemo(() => {
    const now = new Date();
    const currentMonth = now.toISOString().slice(0, 7);
    const map = {};
    transactions.forEach(t => {
      if (t.type === "expense" && t.date && t.date.slice(0, 7) === currentMonth) {
        map[t.category] = (map[t.category] || 0) + Number(t.amount);
      }
    });
    return map;
  }, [transactions]);

  function logout() {
    clearToken();
    router.replace("/login");
  }

  async function save() {
    setSaving(true);
    try {
      const profile = JSON.parse(localStorage.getItem("profile")) || {};
      const updatedProfile = {
        ...profile,
        budgetMonthly: budgetMonthly === "" ? null : Number(budgetMonthly),
        categoryBudgets,
      };
      
      localStorage.setItem("profile", JSON.stringify(updatedProfile));
      
      // Dispatch storage event manually so other tabs/components update
      window.dispatchEvent(new Event("storage"));
      
      toast.push("Budget settings saved locally.", { tone: "success" });
    } catch (e) {
      toast.push("Save failed", { tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  const monthlySpent = Object.values(categoryTotals).reduce((a, b) => a + Number(b || 0), 0);
  const monthlyBudgetNum = budgetMonthly === "" ? null : Number(budgetMonthly);
  const monthlyPct = monthlyBudgetNum ? Math.round((monthlySpent / monthlyBudgetNum) * 100) : null;

  return (
    <AppShell user={user} onLogout={logout}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Budget</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">Set monthly and category budgets with live progress.</p>
        </div>
        <div className="w-40">
          <Button onClick={save} disabled={saving} variant="primary">
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {loading ? <div className="text-sm text-zinc-600 dark:text-zinc-300">Loading budget data...</div> : null}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-2">
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Monthly budget</div>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextInput label="Monthly budget" type="number" value={budgetMonthly} onChange={setBudgetMonthly} placeholder="e.g. 5000" />
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/30">
                <div className="text-xs text-zinc-500 dark:text-zinc-400">This month spent</div>
                <div className="mt-2 text-xl font-semibold text-zinc-900 dark:text-zinc-50">{money(monthlySpent, currency)}</div>
                {monthlyPct !== null ? (
                  <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">{monthlyPct}% used</div>
                ) : (
                  <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">Set a budget to see progress</div>
                )}
              </div>
            </div>
            {monthlyPct !== null ? (
              <div className="mt-4">
                <div className="h-3 w-full rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <div
                    className={[
                      "h-3 rounded-full transition-all",
                      monthlyPct > 100 ? "bg-red-500" : monthlyPct >= 80 ? "bg-amber-500" : "bg-emerald-500",
                    ].join(" ")}
                    style={{ width: `${Math.min(100, Math.max(0, monthlyPct))}%` }}
                  />
                </div>
                {monthlyPct > 100 ? <div className="mt-2 text-xs text-red-600 dark:text-red-300">Budget exceeded.</div> : null}
              </div>
            ) : null}
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Local Alerts</div>
            <div className="mt-3 space-y-2 text-sm text-zinc-600 dark:text-zinc-300">
              {monthlyPct !== null && monthlyPct > 100 ? (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200">
                  You exceeded your monthly budget.
                </div>
              ) : (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950/30">
                  All good. Stay disciplined!
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Category budgets</div>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {CATS.map((c) => {
              const b = Number(categoryBudgets?.[c] || 0);
              const spent = Number(categoryTotals?.[c] || 0);
              const pct = b > 0 ? Math.round((spent / b) * 100) : null;
              return (
                <div key={c} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/30">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 capitalize">{c}</div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">{money(spent, currency)}</div>
                  </div>
                  <div className="mt-3">
                    <input
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50"
                      type="number"
                      value={categoryBudgets?.[c] ?? ""}
                      placeholder="0"
                      onChange={(e) => setCategoryBudgets((s) => ({ ...(s || {}), [c]: e.target.value }))}
                    />
                    <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                      Target: {b ? money(b, currency) : "—"} {pct !== null ? `(${pct}% used)` : ""}
                    </div>
                    {pct !== null ? (
                      <div className="mt-2 h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-800">
                        <div
                          className={[
                            "h-2 rounded-full",
                            pct > 100 ? "bg-red-500" : pct >= 80 ? "bg-amber-500" : "bg-emerald-500",
                          ].join(" ")}
                          style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                        />
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
