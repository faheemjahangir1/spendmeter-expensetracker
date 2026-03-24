import Link from "next/link";
import { useId, useState } from "react";

export function TextInput({ label, type = "text", value, onChange, autoComplete, placeholder, name, required }) {
  return (
    <label className="block">
      <div className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{label}</div>
      <input
        className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none ring-0 transition focus:border-zinc-400 focus:ring-4 focus:ring-zinc-200/40 placeholder:text-zinc-400 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/40 dark:focus:border-white/25 dark:focus:ring-white/10"
        type={type}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
      />
    </label>
  );
}

function EyeIcon({ open }) {
  return open ? (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a3 3 0 0 0 4.25 4.25" />
      <path d="M9.9 5.1A10.3 10.3 0 0 1 12 5c6.5 0 10 7 10 7a18.2 18.2 0 0 1-5.1 6.2" />
      <path d="M6.9 6.9C3.7 9 2 12 2 12s3.5 7 10 7c1 0 1.9-.1 2.8-.3" />
    </svg>
  );
}

export function PasswordInput({
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
  name,
  required,
  hint,
}) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <label className="block" htmlFor={id}>
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm font-medium text-zinc-800 dark:text-white/85">{label}</div>
        {hint ? <div className="text-xs text-zinc-500 dark:text-white/50">{hint}</div> : null}
      </div>
      <div className="relative mt-2">
        <input
          id={id}
          className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 pr-11 text-sm text-zinc-900 outline-none ring-0 transition focus:border-zinc-400 focus:ring-4 focus:ring-zinc-200/40 placeholder:text-zinc-400 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/40 dark:focus:border-white/25 dark:focus:ring-white/10"
          type={show ? "text" : "password"}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required={required}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute inset-y-0 right-2 my-1 inline-flex items-center justify-center rounded-lg px-2 text-zinc-600 hover:bg-zinc-100 dark:text-white/70 dark:hover:bg-white/10"
          aria-label={show ? "Hide password" : "Show password"}
          title={show ? "Hide password" : "Show password"}
        >
          <EyeIcon open={show} />
        </button>
      </div>
    </label>
  );
}

export function Button({ children, type = "button", onClick, disabled, variant = "primary" }) {
  const base =
    "inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60";
  const styles =
    variant === "primary"
      ? "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      : variant === "secondary"
        ? "border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-zinc-50 dark:hover:bg-zinc-800/60"
        : "bg-transparent text-zinc-900 dark:text-zinc-50";

  return (
    <button className={`${base} ${styles}`} type={type} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function InlineLink({ href, children }) {
  return (
    <Link className="font-medium text-zinc-900 underline underline-offset-4 hover:text-zinc-700 dark:text-zinc-50 dark:hover:text-zinc-200" href={href}>
      {children}
    </Link>
  );
}

export function Alert({ children, tone = "error" }) {
  const cls =
    tone === "error"
      ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200"
      : tone === "success"
        ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200"
        : "border-zinc-200 bg-zinc-50 text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-zinc-200";

  return <div className={`rounded-xl border px-3 py-2 text-sm ${cls}`}>{children}</div>;
}

export function StatCard({ label, value, hint, tone = "neutral" }) {
  const border =
    tone === "danger"
      ? "border-red-200 dark:border-red-900/60"
      : tone === "success"
        ? "border-emerald-200 dark:border-emerald-900/60"
        : "border-zinc-200 dark:border-zinc-800";
  return (
    <div className={`rounded-2xl border ${border} bg-white p-4 shadow-sm dark:bg-zinc-900`}>
      <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</div>
      <div className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{value}</div>
      {hint ? <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{hint}</div> : null}
    </div>
  );
}
