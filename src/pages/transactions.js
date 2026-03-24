import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { apiFetch } from "@/lib/api";
import { getToken } from "@/lib/auth";
import AppShell from "@/components/AppShell";
import TransactionManager from "@/components/TransactionManager";
import { clearToken } from "@/lib/auth";

export default function TransactionsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (isLoggedIn !== "true") {
      clearToken();
      router.replace("/login");
      return;
    }
    const savedUserStr = localStorage.getItem("user");
    if (savedUserStr) {
      setUser(JSON.parse(savedUserStr));
    }
    setLoading(false);
  }, [router]);

  function logout() {
    clearToken();
    router.replace("/login");
  }

  if (loading) {
    return (
      <AppShell user={null} onLogout={logout}>
        <div className="p-8 text-center text-zinc-500">Loading...</div>
      </AppShell>
    );
  }

  return (
    <AppShell user={user} onLogout={logout}>
      <div className="max-w-4xl mx-auto p-6">
        <TransactionManager user={user} />
      </div>
    </AppShell>
  );
}
