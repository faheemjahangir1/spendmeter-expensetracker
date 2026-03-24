import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import AppShell from "@/components/AppShell";
import { Alert, Button, PasswordInput, TextInput } from "@/components/ui";
import { apiFetch } from "@/lib/api";
import { clearToken, getToken, setToken } from "@/lib/auth";
import { useToast } from "@/components/Toast";
import ThemeToggle from "@/components/ThemeToggle";

export default function ProfilePage() {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [user, setUser] = useState(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [country, setCountry] = useState("US");
  const [budgetMonthly, setBudgetMonthly] = useState("");
  
  // 1. 🧠 FIX IMAGE STATE
  const [image, setImage] = useState(null);
  
  const [saving, setSaving] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [changingPw, setChangingPw] = useState(false);

// Load local profile data
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (isLoggedIn !== "true") {
      clearToken();
      router.replace("/login");
      return;
    }
    const savedUserStr = localStorage.getItem("user");
    if (savedUserStr) {
      const savedUser = JSON.parse(savedUserStr);
      setUser(savedUser);
      setEmail(savedUser.email || "");
    }
    const saved = JSON.parse(localStorage.getItem("profile"));
    if (saved) {
      setName(saved.name || "");
      setCountry(saved.country || "");
      setCurrency(saved.currency || "");
      setImage(saved.image || null);
    }
    setLoading(false);
  }, [router]);

  function logout() {
    clearToken();
    router.replace("/login");
  }

  const handleSave = () => {
    const profileData = {
      name,
      email,
      country,
      currency,
      image,
      budgetMonthly: budgetMonthly === "" ? null : Number(budgetMonthly),
    };

    localStorage.setItem("profile", JSON.stringify(profileData));
    // Dispatch storage event so other components (Dashboard, Analytics, etc.) update
    window.dispatchEvent(new Event("storage"));
    toast.push("Profile saved locally.", { tone: "success" });
  };

  async function saveToServer(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const body = {
        name,
        country,
        currency,
        budgetMonthly: budgetMonthly === "" ? null : Number(budgetMonthly),
        notificationsEnabled,
      };
      
      // Still try to save to server if possible
      try {
        const data = await apiFetch("/api/profile", { method: "PATCH", auth: true, body });
        setUser(data.user);
        setSuccess("Profile updated on server.");
      } catch (err) {
        console.warn("Server update failed, saved locally only.", err);
      }

      // Always save locally
      handleSave();
    } catch (err) {
      setError(err.message || "Save failed");
      toast.push(err.message || "Save failed", { tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setError("Please fill in all password fields.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError("New passwords do not match.");
      return;
    }
    setChangingPw(true);
    try {
      await apiFetch("/api/profile/password", {
        method: "PATCH",
        auth: true,
        body: { currentPassword, newPassword },
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setSuccess("Password changed.");
      toast.push("Password changed.", { tone: "success" });
    } catch (err) {
      setError(err.message || "Password change failed");
      toast.push(err.message || "Password change failed", { tone: "error" });
    } finally {
      setChangingPw(false);
    }
  }



  return (
    <AppShell user={user} onLogout={logout}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Profile</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">Manage your account and preferences.</p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {loading ? <div className="text-sm text-zinc-600 dark:text-zinc-300">Loading...</div> : null}
        {error ? <Alert>{error}</Alert> : null}
        {success ? <Alert tone="success">{success}</Alert> : null}

        {!loading && user ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 flex flex-col items-center">
              <div className="mb-4">
                {/* 3. 🖼 SHOW IMAGE (FIX NOT DISPLAYING ISSUE) & 7. 🎨 IMAGE SIZE FIX */}
                {image ? (
                  <img
                    src={image}
                    alt="Profile"
                    style={{
                      width: "120px",
                      height: "120px",
                      borderRadius: "50%",
                      objectFit: "cover"
                    }}
                  />
                ) : (
                  <p className="text-zinc-500">No Image</p>
                )}
              </div>

              {/* 2. 📤 FIX IMAGE UPLOAD (IMPORTANT) */}
              <input
                type="file"
                accept="image/*"
                className="mt-2 block w-full text-xs text-zinc-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-zinc-100 file:text-zinc-700 hover:file:bg-zinc-200 dark:file:bg-zinc-800 dark:file:text-zinc-200"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      setImage(reader.result);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />

              {/* 4. ❌ REMOVE IMAGE BUTTON */}
              {image && (
                <button 
                  onClick={() => setImage(null)}
                  className="mt-3 text-xs font-medium text-red-600 hover:text-red-700 transition"
                >
                  Remove Image
                </button>
              )}
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-2">
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Account Details</div>
              <form className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2" onSubmit={saveToServer}>
                <TextInput label="Name" value={name} onChange={setName} required />
                <TextInput label="Email" value={email} onChange={setEmail} required disabled />
                <TextInput label="Country (ISO)" value={country} onChange={setCountry} placeholder="US" required />
                <div className="flex flex-col gap-1.5">
                   <label className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Currency</label>
                   <select 
                     className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm dark:border-zinc-800 dark:bg-zinc-950/30 dark:text-zinc-50"
                     value={currency}
                     onChange={(e) => setCurrency(e.target.value)}
                   >
                     <option value="USD">USD ($)</option>
                     <option value="INR">INR (₹)</option>
                     <option value="EUR">EUR (€)</option>
                     <option value="GBP">GBP (£)</option>
                   </select>
                </div>
                <TextInput label="Monthly budget (optional)" type="number" value={budgetMonthly} onChange={setBudgetMonthly} placeholder="500" />
                <div className="md:col-span-2 flex gap-2">
                  <div className="w-1/2">
                    <Button type="submit" disabled={saving}>
                      {saving ? "Saving..." : "Save to Server"}
                    </Button>
                  </div>
                  <div className="w-1/2">
                    <Button variant="secondary" onClick={handleSave} type="button">
                      Save Locally
                    </Button>
                  </div>
                </div>
              </form>

              <div className="mt-8 border-t border-zinc-200 pt-6 dark:border-zinc-800">
                <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Preferences</div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">Dark mode</div>
                    <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Toggle theme for the whole app.</div>
                  </div>
                  <ThemeToggle />
                </div>
              </div>

              <div className="mt-8 border-t border-zinc-200 pt-6 dark:border-zinc-800">
                <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Security</div>
                {user?.provider === "local" ? (
                  <form className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2" onSubmit={changePassword}>
                    <PasswordInput label="Current password" value={currentPassword} onChange={setCurrentPassword} autoComplete="current-password" required />
                    <div />
                    <PasswordInput label="New password" value={newPassword} onChange={setNewPassword} autoComplete="new-password" required hint="8+ characters" />
                    <PasswordInput label="Confirm new password" value={confirmNewPassword} onChange={setConfirmNewPassword} autoComplete="new-password" required />
                    <div className="md:col-span-2">
                      <div className="w-52">
                        <Button type="submit" disabled={changingPw}>
                          {changingPw ? "Changing..." : "Change password"}
                        </Button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">Password changes are disabled for OAuth accounts.</div>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
