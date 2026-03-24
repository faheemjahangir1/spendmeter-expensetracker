import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Alert, Button, TextInput } from "@/components/ui";
import { useToast } from "@/components/Toast";

function guessCategory(text) {
  const t = String(text || "").toLowerCase();
  if (/(uber|bolt|lyft|taxi|metro|bus|train|fuel|petrol|diesel)/.test(t)) return "transport";
  if (/(netflix|spotify|prime|subscription|hulu)/.test(t)) return "entertainment";
  if (/(restaurant|cafe|coffee|pizza|burger|food|swiggy|zomato)/.test(t)) return "food";
  if (/(electric|water|gas|rent|bill|internet)/.test(t)) return "bills";
  if (/(pharmacy|hospital|clinic|med)/.test(t)) return "health";
  if (/(amazon|shopping|mall|store)/.test(t)) return "shopping";
  return null;
}

function extractAmount(text) {
  const t = String(text || "");
  const m =
    /total\s*[:\-]?\s*([0-9][0-9,]*\.?[0-9]{0,2})/i.exec(t) ||
    /amount\s*[:\-]?\s*([0-9][0-9,]*\.?[0-9]{0,2})/i.exec(t) ||
    /([0-9][0-9,]*\.?[0-9]{0,2})\s*(inr|rs|usd|eur|gbp|jpy)?/i.exec(t);
  if (!m) return null;
  const num = Number(String(m[1]).replaceAll(",", ""));
  return Number.isFinite(num) ? num : null;
}

function extractDate(text) {
  const t = String(text || "");
  const iso = /(\d{4})[-\/.](\d{2})[-\/.](\d{2})/.exec(t);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dmy = /(\d{2})[-\/.](\d{2})[-\/.](\d{4})/.exec(t);
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  return null;
}

function moneyHint(currency) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(123.45);
  } catch {
    return "123.45";
  }
}

export default function TransactionModal({ open, onClose, mode, type, initial, currency = "USD", onSaved }) {
  const isExpense = type === "expense";
  const title = mode === "edit" ? `Edit ${isExpense ? "expense" : "income"}` : `Add ${isExpense ? "expense" : "income"}`;
  const toast = useToast();

  const defaults = useMemo(() => {
    if (!initial) {
      return {
        amount: "",
        date: new Date().toISOString().slice(0, 10),
        category: "food",
        source: "Salary",
        notes: "",
        paymentMethod: isExpense ? "card" : "bank",
      };
    }
    return {
      amount: String(initial.amount ?? ""),
      date: initial.date ? String(initial.date).slice(0, 10) : new Date().toISOString().slice(0, 10),
      category: initial.category || "food",
      source: initial.source || "Salary",
      notes: initial.notes || "",
      paymentMethod: initial.paymentMethod || (isExpense ? "card" : "bank"),
    };
  }, [initial, isExpense]);

  const [amount, setAmount] = useState(defaults.amount);
  const [date, setDate] = useState(defaults.date);
  const [category, setCategory] = useState(defaults.category);
  const [source, setSource] = useState(defaults.source);
  const [notes, setNotes] = useState(defaults.notes);
  const [paymentMethod, setPaymentMethod] = useState(defaults.paymentMethod);
  const [receipt, setReceipt] = useState(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setAmount(defaults.amount);
    setDate(defaults.date);
    setCategory(defaults.category);
    setSource(defaults.source);
    setNotes(defaults.notes);
    setPaymentMethod(defaults.paymentMethod);
    setReceipt(null);
    setError("");
  }, [defaults, open]);

  if (!open) return null;

  async function runOcr() {
    if (!receipt) return;
    if (receipt.type === "application/pdf") {
      toast.push("OCR for PDF receipts is not supported yet.", { tone: "error" });
      return;
    }
    setOcrLoading(true);
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng");
      const { data } = await worker.recognize(receipt);
      await worker.terminate();
      const text = String(data?.text || "");

      const amt = extractAmount(text);
      const dt = extractDate(text);
      const cat = guessCategory(text);
      if (amt && (!amount || Number(amount) === 0)) setAmount(String(amt));
      if (dt) setDate(dt);
      if (cat) setCategory(cat);
      if (!notes) setNotes(text.split("\n").slice(0, 2).join(" ").trim().slice(0, 120));
      toast.push("Receipt extracted (beta). Review before saving.", { tone: "success" });
    } catch (e) {
      toast.push(e.message || "OCR failed", { tone: "error" });
    } finally {
      setOcrLoading(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const payload = isExpense
        ? { type: "expense", amount: Number(amount), category, notes, date, paymentMethod }
        : { type: "income", amount: Number(amount), source, notes, date, paymentMethod };
      
      let saved = { ...payload, id: mode === "edit" ? (initial.id || initial._id) : Date.now() };
      
      const existing = JSON.parse(localStorage.getItem("transactions")) || [];
      let updated;
      
      if (mode === "edit") {
        updated = existing.map(t => (t.id === saved.id || t._id === saved.id) ? saved : t);
      } else {
        updated = [saved, ...existing];
      }
      
      localStorage.setItem("transactions", JSON.stringify(updated));
      // Dispatch storage event for other tabs/windows
      window.dispatchEvent(new Event("storage"));
      // Dispatch custom event for the same tab/window
      window.dispatchEvent(new Event("local-data-updated"));

      toast.push(mode === "edit" ? "Saved changes." : "Transaction added.", { tone: "success" });
      onSaved?.(saved, mode);
    } catch (err) {
      setError(err.message || "Save failed");
      toast.push(err.message || "Save failed", { tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-8">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-5 shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{title}</div>
            <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Amount example: {moneyHint(currency)}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/60"
          >
            ✕
          </button>
        </div>

        {error ? (
          <div className="mt-4">
            <Alert>{error}</Alert>
          </div>
        ) : null}

        <form className="mt-4 space-y-4" onSubmit={submit}>
          <TextInput label="Amount" type="number" value={amount} onChange={setAmount} placeholder="0.00" required />
          <label className="block">
            <div className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Date</div>
            <input
              className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-zinc-50"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>

          {isExpense ? (
            <label className="block">
              <div className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Category</div>
              <select
                className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-zinc-50"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {[
                  { value: "food", label: "🍔 Food" },
                  { value: "transport", label: "🚗 Transport" },
                  { value: "shopping", label: "🛒 Shopping" },
                  { value: "bills", label: "💡 Bills" },
                  { value: "health", label: "🏥 Health" },
                  { value: "entertainment", label: "🎬 Entertainment" },
                  { value: "travel", label: "✈️ Travel" },
                  { value: "education", label: "📚 Education" },
                  { value: "other", label: "➕ Other" },
                ].map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <TextInput label="Source" value={source} onChange={setSource} placeholder="Salary" required />
          )}

          <label className="block">
            <div className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Payment method</div>
            <select
              className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-zinc-50"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              {["cash", "card", "bank", "upi", "other"].map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          {isExpense ? (
            <label className="block">
              <div className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Receipt (optional)</div>
              <input
                className="mt-2 block w-full text-sm text-zinc-700 file:mr-3 file:rounded-xl file:border-0 file:bg-zinc-900 file:px-3 file:py-2 file:text-xs file:font-medium file:text-white dark:text-zinc-200 dark:file:bg-zinc-100 dark:file:text-zinc-900"
                type="file"
                accept="image/png,image/jpeg,image/webp,application/pdf"
                onChange={(e) => setReceipt(e.target.files?.[0] || null)}
              />
              <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Max 5MB. JPG/PNG/WebP/PDF.</div>
              {receipt ? (
                <div className="mt-2 w-64">
                  <Button type="button" variant="secondary" onClick={runOcr} disabled={ocrLoading}>
                    {ocrLoading ? "Extracting..." : "Extract details from receipt"}
                  </Button>
                </div>
              ) : null}
            </label>
          ) : null}

          <label className="block">
            <div className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Notes</div>
            <textarea
              className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-zinc-50"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional"
            />
          </label>

          <div className="flex gap-2">
            <div className="flex-1">
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save"}
              </Button>
            </div>
            <div className="flex-1">
              <Button variant="secondary" onClick={onClose} disabled={loading}>
                Cancel
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

