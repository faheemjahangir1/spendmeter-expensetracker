import { createContext, useCallback, useContext, useMemo, useState } from "react";

const ToastCtx = createContext(null);

function ToastItem({ t, onClose }) {
  const toneCls =
    t.tone === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-50"
      : t.tone === "error"
        ? "border-red-200 bg-red-50 text-red-900 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-50"
        : "border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50";
  return (
    <div className={`pointer-events-auto w-full max-w-sm rounded-2xl border px-4 py-3 shadow-lg ${toneCls}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="text-sm font-medium">{t.message}</div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/60"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const push = useCallback((message, { tone = "info", timeoutMs = 2500 } = {}) => {
    const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
    const t = { id, message, tone };
    setToasts((s) => [t, ...s].slice(0, 4));
    window.setTimeout(() => {
      setToasts((s) => s.filter((x) => x.id !== id));
    }, timeoutMs);
  }, []);

  const api = useMemo(() => ({ push }), [push]);

  return (
    <ToastCtx.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[100] flex flex-col gap-2">
        {toasts.map((t) => (
          <ToastItem key={t.id} t={t} onClose={() => setToasts((s) => s.filter((x) => x.id !== t.id))} />
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

