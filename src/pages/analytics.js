import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import AppShell from "@/components/AppShell";
import { Alert, Button, StatCard } from "@/components/ui";
import { clearToken } from "@/lib/auth";
import { useToast } from "@/components/Toast";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from "recharts";

const COLORS = ["#10b981", "#ef4444", "#3b82f6", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4", "#71717a"];

function money(n, currency = "USD") {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(Number(n || 0));
  } catch {
    return `${currency} ${Number(n || 0).toFixed(2)}`;
  }
}

export default function AnalyticsPage() {
  const router = useRouter();
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [currency, setCurrency] = useState("INR");
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  const loadData = () => {
    const data = JSON.parse(localStorage.getItem("transactions")) || [];
    setTransactions(data);
    const profile = JSON.parse(localStorage.getItem("profile"));
    if (profile?.currency) setCurrency(profile.currency);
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

  // Current month transactions for stats and pie chart
  const monthTransactions = useMemo(() => 
    transactions.filter(t => t.date && t.date.slice(0, 7) === selectedMonth),
    [transactions, selectedMonth]
  );

  const totalIncome = useMemo(() => monthTransactions.filter(t => t.type === "income").reduce((acc, t) => acc + Number(t.amount || 0), 0), [monthTransactions]);
  const totalExpense = useMemo(() => monthTransactions.filter(t => t.type === "expense").reduce((acc, t) => acc + Number(t.amount || 0), 0), [monthTransactions]);
  const savings = totalIncome - totalExpense;

  // 1. Line Chart Data (Monthly Trend - Last 6 Months)
  const lineData = useMemo(() => {
    const series = {};
    const now = new Date();
    // Initialize last 6 months
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('default', { month: 'short' });
      series[m] = { name: label, income: 0, expense: 0 };
    }

    transactions.forEach(t => {
      // Ensure we only take YYYY-MM
      const m = t.date?.slice(0, 7);
      if (series[m]) {
        const amt = Number(t.amount || 0);
        if (t.type === "income") series[m].income += amt;
        else if (t.type === "expense") series[m].expense += amt;
      }
    });

    return Object.values(series);
  }, [transactions]);

  // 2. Pie Chart Data (Category Distribution for Selected Month)
  const pieData = useMemo(() => {
    const cats = {};
    monthTransactions.filter(t => t.type === "expense").forEach(t => {
      const c = t.category || "other";
      cats[c] = (cats[c] || 0) + Number(t.amount);
    });
    return Object.entries(cats).map(([name, value]) => ({ 
      name: name.charAt(0).toUpperCase() + name.slice(1), 
      value 
    })).sort((a, b) => b.value - a.value);
  }, [monthTransactions]);

  function logout() {
    clearToken();
    router.replace("/login");
  }

  if (loading) return null;

  return (
    <AppShell user={user} onLogout={logout}>
      <div className="p-4 sm:p-8 max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Analytics</h1>
            <p className="text-zinc-500 dark:text-zinc-400 mt-1">Income & Expense insights</p>
          </div>
          
          <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider ml-2">Display Month</span>
            <input 
              type="month" 
              value={selectedMonth} 
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 text-zinc-900 dark:text-zinc-50 outline-none cursor-pointer"
            />
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard label="Monthly Income" value={money(totalIncome, currency)} tone="success" />
          <StatCard label="Monthly Expenses" value={money(totalExpense, currency)} tone="danger" />
          <StatCard label="Savings" value={money(savings, currency)} tone={savings >= 0 ? "success" : "danger"} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Trend Line Chart */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm lg:col-span-2">
            <h3 className="text-lg font-bold mb-6 text-zinc-900 dark:text-zinc-50">Monthly Trend (Income vs Expense)</h3>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    formatter={(value) => money(value, currency)}
                  />
                  <Legend verticalAlign="top" align="right" height={36} iconType="circle" />
                  <Line type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="expense" name="Expense" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Expense breakdown Pie Chart */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <h3 className="text-lg font-bold mb-6 text-zinc-900 dark:text-zinc-50">Expense breakdown (Selected Month)</h3>
            <div className="h-80 w-full">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                      label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => money(value, currency)} />
                    <Legend iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-zinc-500 italic">
                  No expense data for this period
                </div>
              )}
            </div>
          </div>

          {/* Additional Info / List */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <h3 className="text-lg font-bold mb-6 text-zinc-900 dark:text-zinc-50">Spending Insights</h3>
            <div className="space-y-4">
               <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/10">
                 <span className="text-sm font-medium text-emerald-800 dark:text-emerald-400">Total Savings</span>
                 <span className="text-lg font-bold text-emerald-600">{money(savings, currency)}</span>
               </div>
               <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50">
                 <p className="text-xs text-zinc-500 uppercase font-bold mb-1">Highest Spending Category</p>
                 <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                   {pieData[0]?.name || "N/A"}
                 </p>
               </div>
               <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50">
                 <p className="text-xs text-zinc-500 uppercase font-bold mb-1">Average Daily Expense</p>
                 <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                   {money(totalExpense / 30, currency)}
                 </p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
