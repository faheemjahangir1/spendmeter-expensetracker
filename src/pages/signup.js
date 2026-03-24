import { useMemo, useState } from "react";
import { useRouter } from "next/router";
import AuthLayout from "@/components/AuthLayout";
import { Alert, Button, InlineLink, PasswordInput, TextInput } from "@/components/ui";
import { apiFetch } from "@/lib/api";
import { setToken } from "@/lib/auth";
import { useToast } from "@/components/Toast";

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

export default function SignupPage() {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const strength = useMemo(() => {
    const p = String(password || "");
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    const label = score <= 1 ? "Weak" : score === 2 ? "Okay" : score === 3 ? "Good" : "Strong";
    const pct = (score / 4) * 100;
    return { score, label, pct };
  }, [password]);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    const nameTrimmed = String(name || "").trim();
    const emailTrimmed = String(email || "").trim();
    if (!nameTrimmed || !emailTrimmed || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }
    if (!isValidEmail(emailTrimmed)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (String(password).length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (strength.score <= 1) {
      setError("Please choose a stronger password.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      // Simulate local signup
      const users = JSON.parse(localStorage.getItem("users") || "[]");
      
      if (users.find(u => u.email === emailTrimmed)) {
        throw new Error("User already exists.");
      }

      const newUser = { 
        id: Date.now(), 
        name: nameTrimmed, 
        email: emailTrimmed, 
        password 
      };
      
      users.push(newUser);
      localStorage.setItem("users", JSON.stringify(users));
      
      // Auto Login
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("auth_token", "demo_token");
      localStorage.setItem("user", JSON.stringify(newUser));

      setSuccess(true);
      toast.push("Account created.", { tone: "success" });
      setTimeout(() => router.push("/"), 650);
    } catch (err) {
      const msg = err?.message || "Signup failed";
      setError(msg);
      toast.push(msg, { tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Start tracking with a clean, modern dashboard.">
      {error ? (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      ) : null}

      <form className="space-y-4" onSubmit={onSubmit}>
        <TextInput label="Name" value={name} onChange={setName} autoComplete="name" placeholder="Jane Doe" required />
        <TextInput label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" placeholder="you@example.com" required />
        <PasswordInput label="Password" value={password} onChange={setPassword} autoComplete="new-password" placeholder="At least 8 characters" required hint={`Strength: ${strength.label}`} />
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
          <div className="flex items-center justify-between text-xs text-white/60">
            <span>Password strength</span>
            <span className="font-medium text-white/80">{strength.label}</span>
          </div>
          <div className="mt-2 h-2 w-full rounded-full bg-white/10">
            <div
              className={[
                "h-2 rounded-full transition-all",
                strength.score <= 1 ? "bg-red-400/90" : strength.score === 2 ? "bg-amber-400/90" : strength.score === 3 ? "bg-sky-400/90" : "bg-emerald-400/90",
              ].join(" ")}
              style={{ width: `${Math.max(6, strength.pct)}%` }}
            />
          </div>
          <div className="mt-2 text-[11px] text-white/50">Use 8+ chars with a number and a symbol for best results.</div>
        </div>
        <PasswordInput label="Confirm password" value={confirmPassword} onChange={setConfirmPassword} autoComplete="new-password" placeholder="Repeat your password" required />
        <Button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create account"}
        </Button>
      </form>

      {success ? (
        <div className="mt-5 grid place-items-center">
          <div className="grid h-12 w-12 animate-[pop_650ms_ease-out_1] place-items-center rounded-2xl bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-400/20">
            ✓
          </div>
          <div className="mt-2 text-sm text-white/80">Success! Redirecting…</div>
          <style jsx>{`
            @keyframes pop {
              0% { transform: scale(0.7); opacity: 0; }
              70% { transform: scale(1.06); opacity: 1; }
              100% { transform: scale(1); opacity: 1; }
            }
          `}</style>
        </div>
      ) : null}

      <div className="mt-6 text-center text-sm text-white/70">
        Already have an account? <InlineLink href="/login">Sign in</InlineLink>
      </div>
    </AuthLayout>
  );
}

