import { useState, useEffect, useMemo } from "react";
import { apiFetch } from "@/lib/api";
import { Alert, Button, StatCard, TextInput } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { AiOutlineArrowUp, AiOutlineArrowDown } from 'react-icons/ai';
import { formatSafe, safeDateTimestamp } from "@/lib/utils";
import QuickTransactionForm from "./QuickTransactionForm.js";
import TransactionModal from "./TransactionModal.js";

/**
 * TransactionManager - Complete transaction management component
 * Demonstrates immediate state updates when adding transactions
 * Uses proper React state management and API integration
 */
export default function TransactionManager({ user }) {
  const [profile, setProfile ] = useState({ currency: "INR" });

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("profile"));
    if (saved) setProfile(saved);
  }, []);
  const toast = useToast();
  
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  
  // State for transactions list
  const [transactions, setTransactions] = useState([]);  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all"); // "all", "income", "expenses"
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [summary, setSummary] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState(""); 
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  // Load transactions from localStorage
  function loadTransactionsFromStorage() {
    try {
      const data = JSON.parse(localStorage.getItem("transactions")) || [];
      setTransactions(data);
    } catch (err) {
      console.error("Failed to load transactions from storage", err);
      setTransactions([]);
    }
  }

  // Initial load and storage listener
  useEffect(() => {
    loadTransactionsFromStorage();

    const handleStorageChange = (e) => {
      if (e.key === "transactions" || e.key === "profile") {
        loadTransactionsFromStorage();
        if (e.key === "profile") {
          const saved = JSON.parse(localStorage.getItem("profile"));
          if (saved) setProfile(saved);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // Update localStorage helper
  const saveTransactionsToStorage = (updated) => {
    localStorage.setItem("transactions", JSON.stringify(updated));
    // Manually trigger storage event for the current window
    window.dispatchEvent(new Event("storage"));
  };

  /**
   * Handle new transaction added
   */
  function handleTransactionAdded(newTransaction) {
    const updated = [newTransaction, ...transactions];
    setTransactions(updated);
    saveTransactionsToStorage(updated);

    toast.push(
      `${newTransaction.type === "expense" ? "Expense" : "Income"} of ${profile.currency} ${newTransaction.amount} added!`,
      { tone: "success" }
    );
  }

  function handleTransactionUpdated(updatedTransaction) {
    const updated = transactions.map(t => (t.id === updatedTransaction.id || t._id === updatedTransaction.id) ? updatedTransaction : t);
    setTransactions(updated);
    saveTransactionsToStorage(updated);
    toast.push("Transaction updated", { tone: "success" });
  }

  function openEdit(transaction) {
    setEditingTransaction(transaction);
    setModalOpen(true);
  }

  // Format currency amount
  function formatCurrency(amount) {
    try {
      return new Intl.NumberFormat(undefined, { 
        style: "currency", 
        currency: profile.currency 
      }).format(Number(amount || 0));
    } catch {
      return `${profile.currency} ${Number(amount || 0).toFixed(2)}`;
    }
  }

  // Category metadata (copied from Dashboard)
  const CATEGORY_META = {
    food: { icon: "🍔", label: "Food" },
    shopping: { icon: "🛍️", label: "Shopping" },
    transport: { icon: "🚗", label: "Transport" },
    bills: { icon: "🧾", label: "Bills" },
    health: { icon: "🩺", label: "Health" },
    entertainment: { icon: "🎧", label: "Entertainment" },
    travel: { icon: "✈️", label: "Travel" },
    education: { icon: "📚", label: "Education" },
    other: { icon: "✨", label: "Other" },
  };

  // Source metadata (copied from Dashboard)
  const SOURCE_META = {
    salary: { icon: "💼" },
    freelance: { icon: "💻" },
    other: { icon: "💰" },
  };

  // Payment method badges styling (copied from Dashboard)
  const PAYMENT_META = {
    upi: { label: "UPI", class: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800" },
    cash: { label: "Cash", class: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800" },
    card: { label: "Card", class: "bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300 border-purple-200 dark:border-purple-800" },
    credit_card: { label: "Credit", class: "bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300 border-purple-200 dark:border-purple-800" },
  };

  const categories = ["food", "transport", "shopping", "bills", "health", "entertainment", "travel", "education", "other"];

  // Payment badge component (copied from Dashboard)
  function PaymentBadge({ method }) {
    const meta = PAYMENT_META[method] || { label: method, class: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700" };
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.class}`}>
        {meta.label}
      </span>
    );
  }

  // Trend icon with react-icons
  function TrendIcon({ type }) {
    if (type === "income") {
      return <AiOutlineArrowUp className="w-5 h-5 text-emerald-500" />;
    }
    return <AiOutlineArrowDown className="w-5 h-5 text-red-500" />;
  }


  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    let filtered = transactions.filter(t => t.date && t.date.slice(0, 7) === selectedMonth);
    
    // Type filter
    if (filter !== "all") {
      filtered = filtered.filter(t => t.type === filter.slice(0, -1));
    }
    
    // Category filter for expenses
    if (categoryFilter && filter !== "income") {
      filtered = filtered.filter(t => t.category === categoryFilter);
    }
    
    // Search
    if (search) {
      const query = search.toLowerCase();
      filtered = filtered.filter(t => 
        t.notes?.toLowerCase().includes(query) ||
        t.category?.toLowerCase().includes(query) ||
        t.source?.toLowerCase().includes(query)
      );
    }
    
    // Sort
    filtered.sort((a, b) => {
      const dateA = safeDateTimestamp(a.date);
      const dateB = safeDateTimestamp(b.date);
      const amountA = Number(a.amount);
      const amountB = Number(b.amount);
      
      switch (sortBy) {
        case "oldest":
          return dateA - dateB;
        case "highest":
          return amountB - amountA;
        case "lowest":
          return amountA - amountB;
        case "latest":
        default:
          return dateB - dateA;
      }
    });
    
    return filtered;
  }, [transactions, selectedMonth, filter, categoryFilter, search, sortBy]);

  // Delete transaction
  function handleDelete(transactionId, transactionType) {
    const updated = transactions.filter(t => (t.id !== transactionId && t._id !== transactionId));
    setTransactions(updated);
    saveTransactionsToStorage(updated);
    toast.push("Transaction deleted", { tone: "success" });
  }

  const monthTransactions = useMemo(() => transactions.filter(t => t.date && t.date.slice(0, 7) === selectedMonth), [transactions, selectedMonth]);
  const monthIncome = useMemo(() => 
    monthTransactions
      .filter(t => t.type === "income")
      .reduce((acc, t) => acc + Number(t.amount || 0), 0), [monthTransactions]
  );
  const monthExpense = useMemo(() => 
    monthTransactions
      .filter(t => t.type === "expense")
      .reduce((acc, t) => acc + Number(t.amount || 0), 0), [monthTransactions]
  );
  const monthBalance = monthIncome - monthExpense;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Transaction Manager
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-1">
          Add and manage your income and expenses with immediate UI updates
        </p>
      </div>

      {/* Quick Add Form */}
      <QuickTransactionForm
        onTransactionAdded={handleTransactionAdded}
        currency={profile.currency}
      />

      {/* Month Selector */}
      <div className="mb-6 p-4 rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-50 mb-2">
          Select Month
        </label>
        <input
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950/30"
        />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard label="Income" value={formatCurrency(monthIncome)} tone="success" />
        <StatCard label="Expenses" value={formatCurrency(monthExpense)} tone="danger" />
        <StatCard label="Balance" value={formatCurrency(monthBalance)} />
      </div>

      {/* Transactions List */}
      <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        {/* List Header */}
        <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              All Transactions
            </h2>
            
            {/* Filter Buttons */}
            <div className="flex gap-2">
              {["all", "expenses", "income"].map((filterType) => (
                <button
                  key={filterType}
                  onClick={() => setFilter(filterType)}
                  className={`rounded-lg px-3 py-1 text-sm font-medium transition ${
                    filter === filterType
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                      : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                  }`}
                >
                  {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="p-4">
            <Alert tone="error">{error}</Alert>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="p-8 text-center text-sm text-zinc-600 dark:text-zinc-300">
            Loading transactions...
          </div>
        )}

        {/* Transactions List */}
        <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {filteredTransactions.length === 0 && !loading ? (
            <div className="p-8 text-center text-sm text-zinc-600 dark:text-zinc-300">
              {filter === "all" 
                ? "No transactions yet. Add your first transaction above!" 
                : `No ${filter} found. Try changing the filter or add a new transaction.`}
            </div>
          ) : (
            filteredTransactions.map((transaction) => (
              <div
                key={transaction.id || transaction._id}
                className="p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  {/* Transaction Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      {/* Source/Category Icon */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                        (() => {
                          const isIncome = transaction.type === "income";
                          const meta = isIncome 
                            ? (SOURCE_META[transaction.source] || SOURCE_META.other)
                            : (CATEGORY_META[transaction.category] || CATEGORY_META.other);
                          return isIncome 
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                            : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300";
                        })()
                      }`}>
                        {(() => {
                          const isIncome = transaction.type === "income";
                          const meta = isIncome 
                            ? (SOURCE_META[transaction.source] || SOURCE_META.other)
                            : (CATEGORY_META[transaction.category] || CATEGORY_META.other);
                          return meta.icon;
                        })()}
                      </div>
                      
                      {/* Transaction Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-zinc-900 dark:text-zinc-50 truncate">
                            {transaction.type === "expense" 
                              ? transaction.category || "Uncategorized"
                              : transaction.source || "Income"
                            }
                          </span>
                          {transaction.paymentMethod && (
                            <PaymentBadge method={transaction.paymentMethod} />
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
                          <span>{formatSafe(transaction.date, "MMM dd, yyyy")}</span>
                          <span className="w-1 h-1 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                          {transaction.notes}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Amount and Actions */}
                  <div className="flex items-center gap-4">
                    {/* Amount with icon */}
                    <div className={`flex items-center gap-1 text-lg font-bold ${
                      transaction.type === "expense"
                        ? "text-red-600 dark:text-red-400"
                        : "text-emerald-600 dark:text-emerald-400"
                    }`}>
                      <TrendIcon type={transaction.type} />
                      <span>
                        {transaction.type === "expense" ? "-" : "+"}
                        {profile.currency} {transaction.amount}
                      </span>
                    </div>
                    
                    {/* Edit Button */}
                    <button
                      onClick={() => openEdit(transaction)}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors"
                    >
                      Edit
                    </button>
                    
                    {/* Delete Button */}
                    <button
                      onClick={() => handleDelete(transaction.id || transaction._id, transaction.type)}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/30 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>


        {/* Edit Modal */}
        <TransactionModal
          open={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setEditingTransaction(null);
          }}
          mode={editingTransaction ? "edit" : "create"}
          type={editingTransaction?.type || "expense"}
          initial={editingTransaction}
          currency={profile.currency}
          onSaved={handleTransactionUpdated}
        />
      </div>
    </div>
  );
}
