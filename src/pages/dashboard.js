import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { apiFetch } from "@/lib/api";
import { clearToken, getToken, setToken } from "@/lib/auth";
import { Alert, Button } from "@/components/ui";
import AppShell from "@/components/AppShell";
import Dashboard from "@/components/Dashboard";

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [categories, setCategories] = useState(null);
  const [incomeVsExpense, setIncomeVsExpense] = useState(null);
  const [insights, setInsights] = useState(null);
  const [health, setHealth] = useState(null);
  const [goals, setGoals] = useState(null);
  const [heat, setHeat] = useState(null);
  const [recurring, setRecurring] = useState(null);

  const [transactions, setTransactions] = useState([]);
  const [currency, setCurrency] = useState("INR");

  const loadData = () => {
    const data = JSON.parse(localStorage.getItem("transactions")) || [];
    setTransactions(data);
    
    const profile = JSON.parse(localStorage.getItem("profile"));
    if (profile?.currency) {
      setCurrency(profile.currency);
    }
  };

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (isLoggedIn !== "true") {
      router.replace("/login");
      return;
    }
    
    const savedUserStr = localStorage.getItem("user");
    if (savedUserStr) {
      setUser(JSON.parse(savedUserStr));
    }

    loadData();
    
    // Listen for both native storage events (other tabs) and custom local events (same tab)
    const handleStorage = (e) => {
      if (!e || e.key === "transactions" || e.key === "profile" || e.type === "local-data-updated") {
        loadData();
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("local-data-updated", handleStorage);
    setLoading(false);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("local-data-updated", handleStorage);
    };
  }, [router]);

  const dashboardSummary = useMemo(() => {
    const income = transactions
      .filter(t => t.type === "income")
      .reduce((acc, t) => acc + Number(t.amount || 0), 0);
    const expense = transactions
      .filter(t => t.type === "expense")
      .reduce((acc, t) => acc + Number(t.amount || 0), 0);
    return {
      totalIncome: income,
      totalExpense: expense,
      balance: income - expense,
      currency
    };
  }, [transactions, currency]);

  function logout() {
    clearToken();
    router.replace("/login");
  }

  return (
    <AppShell user={user} onLogout={logout}>
      {loading ? <div className="text-sm text-zinc-600 dark:text-zinc-300 min-h-screen flex items-center justify-center">Loading dashboard...</div> : (
        <div className="p-4 sm:p-8 max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Dashboard</h1>
              <p className="text-zinc-500 dark:text-zinc-400 mt-1">Welcome back, {user?.name || user?.email}</p>
            </div>
            <div className="hidden sm:block text-right">
              <p className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Active Currency</p>
              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{currency}</p>
            </div>
          </div>
          
          <Dashboard
            user={user}
            transactions={transactions}
            summary={dashboardSummary}
            currency={currency}
          />
        </div>
      )}
    </AppShell>
  );
}

