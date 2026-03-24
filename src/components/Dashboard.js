import { useEffect, useMemo, useState } from "react";
import { formatSafe } from "@/lib/utils";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Legend, LineChart, Line, BarChart, Bar } from "recharts";
import { apiFetch } from "@/lib/api";
import { Alert, Button, StatCard, TextInput } from "@/components/ui";
import TransactionModal from "@/components/TransactionModal";
import { useToast } from "@/components/Toast";

const COLORS = ["#0ea5e9", "#a78bfa", "#22c55e", "#f59e0b", "#ef4444", "#14b8a6", "#e11d48", "#64748b"];

const CATEGORY_META = {
  food: { icon: "🍜", label: "Food" },
  transport: { icon: "🚌", label: "Transport" },
  shopping: { icon: "🛍️", label: "Shopping" },
  bills: { icon: "🧾", label: "Bills" },
  health: { icon: "🩺", label: "Health" },
  entertainment: { icon: "🎧", label: "Entertainment" },
  travel: { icon: "✈️", label: "Travel" },
  education: { icon: "📚", label: "Education" },
  other: { icon: "✨", label: "Other" },
};

function money(n, currency = "USD") {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(Number(n || 0));
  } catch {
    return `$${Number(n || 0).toFixed(2)}`;
  }
}


function Tabs({ value, onChange, options }) {
  return (
    <div className="flex rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-950/30">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={[
            "flex-1 rounded-lg px-3 py-2 text-xs font-medium transition",
            value === o.value
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/60",
          ].join(" ")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function Dashboard({ user, transactions: transactionsFromProps = [], currency: currencyFromProp = "USD" }) {
  const currency = currencyFromProp;
  const toast = useToast();
  
  const [active, setActive] = useState("expenses");
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;
  
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState("latest");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  // Use props directly
  const allTransactions = transactionsFromProps;

  // Filter transactions for the selected month to calculate stats
  const monthTransactions = useMemo(() => 
    allTransactions.filter(t => t.date && t.date.slice(0, 7) === selectedMonth),
    [allTransactions, selectedMonth]
  );

  const income = useMemo(() =>
    monthTransactions.filter(t => t.type === "income").reduce((acc, t) => acc + Number(t.amount || 0), 0),
    [monthTransactions]
  );

  const expense = useMemo(() =>
    monthTransactions.filter(t => t.type === "expense").reduce((acc, t) => acc + Number(t.amount || 0), 0),
    [monthTransactions]
  );

  const balance = income - expense;

  // Recent 6 transactions
  const recent = useMemo(() => 
    [...allTransactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6),
    [allTransactions]
  );

  // Monthly Series for Bar Chart (Last 6 months)
  const monthlySeries = useMemo(() => {
    const series = {};
    // Last 6 months range
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = d.toISOString().slice(0, 7);
      series[m] = { month: m, label: d.toLocaleString('default', { month: 'short' }), expenses: 0, income: 0 };
    }

    allTransactions.forEach(t => {
      const m = t.date?.slice(0, 7);
      if (series[m]) {
        if (t.type === "expense") series[m].expenses += Number(t.amount);
        else series[m].income += Number(t.amount);
      }
    });
    return Object.values(series).sort((a, b) => a.month.localeCompare(b.month));
  }, [allTransactions]);

  // Category data for Pie Chart (Expense only)
  const catData = useMemo(() => {
    const cats = {};
    monthTransactions.filter(t => t.type === "expense").forEach(t => {
      const cat = t.category || "other";
      cats[cat] = (cats[cat] || 0) + Number(t.amount);
    });
    const total = Object.values(cats).reduce((a, b) => a + b, 0);
    return Object.entries(cats).map(([name, value]) => ({
      name: CATEGORY_META[name]?.label || name,
      value,
      percent: total > 0 ? ((value / total) * 100).toFixed(1) : 0
    })).sort((a, b) => b.value - a.value);
  }, [monthTransactions]);

  // Summary Bar Chart Data (Income vs Expense for selected month)
  const barData = useMemo(() => [
    { name: "Income", value: Number(income), fill: "#22c55e" },
    { name: "Expense", value: Number(expense), fill: "#ef4444" }
  ], [income, expense]);

  const hasData = allTransactions.length > 0;

  // List management (Filtering & Pagination)
  const filteredItems = useMemo(() => {
    let res = allTransactions.filter(t => t.type === (active === "expenses" ? "expense" : "income"));
    
    if (search) {
      const s = search.toLowerCase();
      res = res.filter(t => (t.notes?.toLowerCase().includes(s) || t.source?.toLowerCase().includes(s) || t.category?.toLowerCase().includes(s)));
    }
    
    if (active === "expenses" && category) {
      res = res.filter(t => t.category === category);
    }
    
    if (from) res = res.filter(t => t.date >= from);
    if (to) res = res.filter(t => t.date <= to);
    
    // Sort
    res.sort((a, b) => {
      if (sort === "latest") return new Date(b.date) - new Date(a.date);
      if (sort === "oldest") return new Date(a.date) - new Date(b.date);
      if (sort === "amount_desc") return Number(b.amount) - Number(a.amount);
      if (sort === "amount_asc") return Number(a.amount) - Number(b.amount);
      return 0;
    });
    
    return res;
  }, [allTransactions, active, search, category, from, to, sort]);

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage) || 1;
  const paginatedItems = filteredItems.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  function openCreate(type) {
    setEditing({ type, item: null });
    setModalOpen(true);
  }

  function openEdit(type, item) {
    setEditing({ type, item });
    setModalOpen(true);
  }

  function onDelete(type, id) {
    setConfirmDelete({ type, id });
  }

  function confirmDeleteNow() {
    const id = confirmDelete?.id;
    if (!id) return;
    
    const existing = JSON.parse(localStorage.getItem("transactions")) || [];
    const updated = existing.filter(t => (t.id !== id && t._id !== id));
    localStorage.setItem("transactions", JSON.stringify(updated));
    window.dispatchEvent(new Event("storage"));
    
    toast.push("Deleted from storage.", { tone: "success" });
    setConfirmDelete(null);
  }

  function exportCsv() {
    const headers = ["Date", "Amount", "Type", "Category/Source", "Payment Method", "Notes"];
    const rows = filteredItems.map(t => [
      t.date,
      t.amount,
      t.type,
      t.type === "expense" ? t.category : t.source,
      t.paymentMethod,
      t.notes
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `spendmeter_${active}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Dashboard</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">Track expenses, income, and monthly performance.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="w-44">
            <Button onClick={() => openCreate("expense")}>+ Add expense</Button>
          </div>
          <div className="w-44">
            <Button variant="secondary" onClick={() => openCreate("income")}>
              + Add income
            </Button>
          </div>
        </div>
      </div>

      {/* Budget progress (Mocked or calculated) */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between gap-4">
          <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Monthly budget</div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Calculated from local transactions</div>
        </div>
        <div className="mt-3 h-3 w-full rounded-full bg-zinc-100 dark:bg-zinc-800">
          <div
            className="h-3 rounded-full bg-emerald-500 transition-all"
            style={{ width: `${Math.min(100, (expense / (income || 1000)) * 100)}%` }}
          />
        </div>
      </div>

      <div className="mb-6 p-4 rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-50 mb-2">
          Select Month for Statistics
        </label>
        <input
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950/30"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard label="Balance" value={money(balance, currency)} />
        <StatCard label="Income" value={money(income, currency)} tone="success" />
        <StatCard label="Expenses" value={money(expense, currency)} tone="danger" />
      </div> 

      {!hasData ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 p-12 text-center dark:border-zinc-800 dark:bg-zinc-950/20">
          <div className="text-4xl mb-4">📊</div>
          <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">No data available</div>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400 max-w-xs">
            Add your first income or expense to see the financial breakdown here.
          </p>
          <div className="mt-6">
            <Button onClick={() => setModalOpen(true)}>Add Transaction</Button>
          </div>
        </div>
      ) : monthTransactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50/20 p-8 text-center dark:border-zinc-800 dark:bg-zinc-950/10">
          <div className="text-2xl mb-2">📅</div>
          <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">No transactions in {new Date(selectedMonth + "-02").toLocaleString('default', { month: 'long', year: 'numeric' })}</div>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Try selecting another month or add a transaction for this period.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Income vs Expenses (Selected Month)</div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 13, fontWeight: 500, fill: '#888' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} />
                  <Tooltip 
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    formatter={(value) => money(value, currency)}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={60}>
                    {barData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mb-4 text-sm font-semibold text-zinc-900 dark:text-zinc-50">Expense Breakdown</div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={catData} 
                    dataKey="value" 
                    nameKey="name" 
                    innerRadius={60} 
                    outerRadius={80} 
                    paddingAngle={5}
                    stroke="none"
                    label={({ percent }) => percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ""}
                  >
                    {catData.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                     contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                     formatter={(value) => money(value, currency)}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-2">
          <div className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-50">Recent Activity</div>
          <div className="relative space-y-2">
            {recent.length ? (
              recent.map((t) => (
                <div key={t.id || t._id} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950/30">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="grid h-7 w-7 place-items-center rounded-xl bg-zinc-100 text-sm dark:bg-zinc-800">
                         {t.type === "expense" ? (CATEGORY_META[t.category]?.icon || "−") : "＋"}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-medium text-zinc-900 dark:text-zinc-50">
                          {t.type === "expense" ? `${CATEGORY_META[t.category]?.label || t.category}` : `${t.source || "Income"}`}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">{t.date}</div>
                      </div>
                    </div>
                  </div>
                  <div className={`shrink-0 text-sm font-semibold ${t.type === "expense" ? "text-red-600 dark:text-red-300" : "text-emerald-600 dark:text-emerald-300"}`}>
                    {t.type === "expense" ? "-" : "+"}
                    {money(t.amount, currency)}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-sm text-zinc-600 dark:text-zinc-300 p-4">No recent transactions yet.</div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-50">Summary View</div>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500">Month Income</span>
              <span className="font-semibold text-emerald-600">{money(income, currency)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500">Month Expense</span>
              <span className="font-semibold text-red-600">{money(expense, currency)}</span>
            </div>
            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-between items-center font-bold">
              <span>Savings</span>
              <span className={balance >= 0 ? "text-emerald-600" : "text-red-600"}>{money(balance, currency)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Tabs
              value={active}
              onChange={setActive}
              options={[
                { value: "expenses", label: "Expenses" },
                { value: "income", label: "Income" },
              ]}
            />
            {active === "expenses" ? (
              <select
                className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-zinc-100"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All categories</option>
                {["food", "transport", "shopping", "bills", "health", "entertainment", "travel", "education", "other"].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            ) : null}
            <select
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-zinc-100"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="latest">Latest</option>
              <option value="oldest">Oldest</option>
              <option value="amount_desc">Highest amount</option>
              <option value="amount_asc">Lowest amount</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="w-56">
              <TextInput label="Search" value={search} onChange={setSearch} placeholder="Notes / source..." />
            </div>
            {active === "expenses" ? (
              <div className="w-44 self-end">
                <Button
                  variant="secondary"
                  onClick={exportCsv}
                >
                  Export CSV
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800">
          <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800">
            <thead className="bg-zinc-50 dark:bg-zinc-950/30">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-300">Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-300">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                  {active === "expenses" ? "Category" : "Source"}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-300">Notes</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-zinc-600 dark:text-zinc-300">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 bg-white dark:divide-zinc-800 dark:bg-zinc-900">
              {paginatedItems.length ? (
                paginatedItems.map((it) => (
                  <tr key={it.id || it._id}>
                    <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-200">{it.date}</td>
                    <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-200">{money(it.amount, currency)}</td>
                    <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-200">
                      {active === "expenses" ? (
                        <span className="inline-flex items-center gap-2">
                           <span className="grid h-6 w-6 place-items-center rounded-lg bg-zinc-100 text-sm dark:bg-zinc-800">
                            {CATEGORY_META[it.category]?.icon || "✨"}
                          </span>
                          {CATEGORY_META[it.category]?.label || it.category}
                        </span>
                      ) : (
                        it.source
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-300">{it.notes || "-"}</td>
                    <td className="px-4 py-3 text-right text-sm">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(active === "expenses" ? "expense" : "income", it)}
                          className="rounded-lg px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800/60"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(active === "expenses" ? "expense" : "income", it.id || it._id)}
                          className="rounded-lg px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/30"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="px-4 py-4 text-sm text-zinc-600 dark:text-zinc-300" colSpan={5}>
                    No results.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Page {page} / {totalPages}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950/30"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950/30"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <TransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        mode={editing?.item ? "edit" : "create"}
        type={editing?.type || "expense"}
        initial={editing?.item || null}
        currency={currency}
        onSaved={async () => {
          setModalOpen(false);
          // Sync happens via storage event if redirected, but here we might need to refresh
          // However, in this architecture, the parent dashboard.js page will handle the storage event
          // when we dispatch it in TransactionModal.
        }}
      />

      {/* Confirmation modal */}
      {confirmDelete ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Delete transaction?</div>
            <div className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">This action cannot be undone.</div>
            <div className="mt-4 flex gap-2">
              <div className="flex-1">
                <Button variant="secondary" onClick={() => setConfirmDelete(null)}>
                   Cancel
                </Button>
              </div>
              <div className="flex-1">
                <Button
                  onClick={confirmDeleteNow}
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>

  );
}
