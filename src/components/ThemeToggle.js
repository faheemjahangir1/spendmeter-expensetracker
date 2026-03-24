import { useEffect, useState } from "react";
import { applyTheme, getTheme, setTheme } from "@/lib/theme";

export default function ThemeToggle() {
  const [theme, setThemeState] = useState("system");

  useEffect(() => {
    const t = getTheme();
    setThemeState(t);
    applyTheme(t);
  }, []);

  function cycle() {
    const next = theme === "system" ? "light" : theme === "light" ? "dark" : "system";
    setThemeState(next);
    setTheme(next);
  }

  const label = theme === "system" ? "System" : theme === "light" ? "Light" : "Dark";
  return (
    <button
      type="button"
      onClick={cycle}
      className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
      title="Toggle theme"
    >
      {label}
    </button>
  );
}

