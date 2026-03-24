import { useState } from "react";
import { Button } from "./ui";
import { apiFetch } from "@/lib/api";
import { useToast } from "./Toast";

/**
 * QuickTransactionForm - Simple form for adding income/expenses
 * Calls onTransactionAdded callback with new transaction data for immediate UI update
 */
export default function QuickTransactionForm({ onTransactionAdded, currency = "USD" }) {
  const toast = useToast();
  const [isIncome, setIsIncome] = useState(false);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("food");
  const [source, setSource] = useState("salary");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16));

  // Category options for expenses
  const expenseCategories = [
    { value: "food", label: "🍔 Food" },
    { value: "transport", label: "🚗 Transport" },
    { value: "shopping", label: "🛒 Shopping" },
    { value: "bills", label: "💡 Bills" },
    { value: "health", label: "🏥 Health" },
    { value: "entertainment", label: "🎬 Entertainment" },
    { value: "travel", label: "✈️ Travel" },
    { value: "education", label: "📚 Education" },
    { value: "other", label: "➕ Other" },
  ];

  // Source options for income
  const incomeSources = [
    { value: "salary", label: "💰 Salary" },
    { value: "freelance", label: "💻 Freelance" },
    { value: "other", label: "➕ Other" },
  ];

  // Payment methods
  const paymentMethods = [
    { value: "cash", label: "Cash" },
    { value: "upi", label: "UPI" },
    { value: "card", label: "Card" },
    { value: "credit_card", label: "Credit Card" },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      toast.push("Please enter a valid amount", { tone: "error" });
      return;
    }

    setLoading(true);
    try {
      const type = isIncome ? "income" : "expense";
      const newTransaction = {
        id: Date.now(),
        type,
        amount: parseFloat(amount),
        date,
        ...(isIncome ? { source } : { category }),
        paymentMethod,
        notes: notes.trim() || "",
      };

      // Get existing and save
      const existing = JSON.parse(localStorage.getItem("transactions")) || [];
      const updated = [newTransaction, ...existing];
      localStorage.setItem("transactions", JSON.stringify(updated));
      
      // Notify other pages/components (other tabs)
      window.dispatchEvent(new Event("storage"));
      // Notify same page/component (this tab)
      window.dispatchEvent(new Event("local-data-updated"));

      // Call parent callback for immediate UI update (if still used)
      onTransactionAdded(newTransaction);

      // Reset form
      setAmount("");
      setCategory("food");
      setSource("salary");
      setPaymentMethod("cash");
      setNotes("");
      setDate(new Date().toISOString().slice(0, 16));
      toast.push("Transaction added successfully!", { tone: "success" });
    } catch (err) {
      toast.push(err.message || "Failed to add transaction", { tone: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-zinc-200 p-6 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-xl font-bold mb-4 text-zinc-900 dark:text-zinc-50">
        Add Quick Transaction
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type Toggle */}
        <div className="flex gap-4 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 w-fit">
          <button
            type="button"
            onClick={() => setIsIncome(true)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${isIncome ? "bg-emerald-600 text-white shadow-sm" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300"}`}
          >
            Income
          </button>
          <button
            type="button"
            onClick={() => setIsIncome(false)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${!isIncome ? "bg-red-600 text-white shadow-sm" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300"}`}
          >
            Expense
          </button>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium mb-2 text-zinc-700 dark:text-zinc-300">
            Amount ({currency})
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 shadow-sm focus:border-zinc-400 focus:ring-1 focus:ring-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-500 dark:focus:ring-zinc-500"
            placeholder="0.00"
            required
          />
        </div>

        {/* Category/Source Select */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2 text-zinc-700 dark:text-zinc-300">
              {isIncome ? "Source" : "Category"}
            </label>
            <select
              value={isIncome ? source : category}
              onChange={(e) => {
                if (isIncome) setSource(e.target.value);
                else setCategory(e.target.value);
              }}
              className="w-full rounded-xl border border-zinc-200 px-4 py-3 shadow-sm focus:border-zinc-400 focus:ring-1 focus:ring-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-500 dark:focus:ring-zinc-500"
            >
              {(isIncome ? incomeSources : expenseCategories).map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium mb-2 text-zinc-700 dark:text-zinc-300">
              Payment Method
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-4 py-3 shadow-sm focus:border-zinc-400 focus:ring-1 focus:ring-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-500 dark:focus:ring-zinc-500"
            >
              {paymentMethods.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date and Notes */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2 text-zinc-700 dark:text-zinc-300">
              Date
            </label>
            <input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-4 py-3 shadow-sm focus:border-zinc-400 focus:ring-1 focus:ring-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-500 dark:focus:ring-zinc-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-zinc-700 dark:text-zinc-300">
              Notes (optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-4 py-3 shadow-sm focus:border-zinc-400 focus:ring-1 focus:ring-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-500 dark:focus:ring-zinc-500"
              placeholder="e.g. Grocery shopping"
              maxLength={100}
            />
          </div>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={loading || !amount}
          className="w-full"
        >
          {loading ? "Adding..." : `Add ${isIncome ? "Income" : "Expense"}`}
        </Button>
      </form>
    </div>
  );
}
