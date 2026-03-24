import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import AuthLayout from "@/components/AuthLayout";
import { Alert, Button, PasswordInput, TextInput, InlineLink } from "@/components/ui";

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Pre-set demo user
  useEffect(() => {
    const existingUser = localStorage.getItem("user");
    if (!existingUser) {
      localStorage.setItem("user", JSON.stringify({
        email: "demo@gmail.com",
        password: "123456"
      }));
    }
  }, []);

  // Auto redirect if already logged in
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (isLoggedIn === "true") {
      router.replace("/");
    }
  }, [router]);

  async function onSubmit(e) {
    if (e) e.preventDefault();
    setError("");
    const emailTrimmed = String(email || "").trim();
    
    // Check users in localStorage
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    
    // Default demo account
    const isDefaultDemo = emailTrimmed === "demo@gmail.com" && password === "123456";
    const foundUser = users.find(u => u.email === emailTrimmed && u.password === password);
    
    if (isDefaultDemo || foundUser) {
      setLoading(true);
      try {
        const userToStore = isDefaultDemo ? { email: "demo@gmail.com", name: "Demo User" } : foundUser;
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("auth_token", "demo_token");
        localStorage.setItem("user", JSON.stringify(userToStore));
        window.location.href = "/";
      } catch (err) {
        setError("Login failed. Please try again.");
      } finally {
        setLoading(false);
      }
      return;
    }

    setError("Invalid email or password.");
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in with your account.">
      <div className="mb-4 rounded-xl border border-blue-500/20 bg-blue-500/10 p-4 text-sm text-blue-200">
        <div className="font-semibold text-white">Demo Login:</div>
        <div className="flex flex-col gap-0.5 mt-1 opacity-90">
             <div>Email: <span className="font-mono text-white">demo@gmail.com</span></div>
             <div>Password: <span className="font-mono text-white">123456</span></div>
        </div>
        <button 
          type="button"
          onClick={() => {
            setEmail("demo@gmail.com");
            setPassword("123456");
          }}
          className="mt-3 block w-full rounded-lg bg-blue-500/20 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-200 hover:bg-blue-500/30 transition-all border border-blue-500/30"
        >
          Use Demo Account
        </button>
      </div>

      {error ? <Alert>{error}</Alert> : null}
      
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <TextInput 
          label="Email" 
          type="email" 
          value={email} 
          onChange={setEmail} 
          autoComplete="email" 
          placeholder="you@example.com" 
          required 
        />
        <PasswordInput 
          label="Password" 
          value={password} 
          onChange={setPassword} 
          autoComplete="current-password" 
          placeholder="Your password" 
          required 
        />
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Signing in..." : "Sign in"}
        </Button>
      </form>
      
      <div className="mt-6">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-white/10"></span>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[#0b0b0b] px-2 text-white/50">Or continue with</span>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <button 
            type="button"
            onClick={() => {
              localStorage.setItem("isLoggedIn", "true");
              localStorage.setItem("auth_token", "demo_token");
              localStorage.setItem("user", JSON.stringify({
                email: "demo@gmail.com",
                provider: "google"
              }));
              window.location.href = "/";
            }}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition-all hover:bg-white/10 active:scale-[0.98]"
          >
            <img src="/google.png" width="20" height="20" alt="Google" />
            Continue with Google
          </button>

          <button 
            type="button"
            onClick={() => {
              localStorage.setItem("isLoggedIn", "true");
              localStorage.setItem("auth_token", "demo_token");
              localStorage.setItem("user", JSON.stringify({
                email: "demo@gmail.com",
                provider: "github"
              }));
              window.location.href = "/";
            }}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition-all hover:bg-white/10 active:scale-[0.98]"
          >
            <img src="/github.png" width="20" height="20" alt="GitHub" />
            Continue with GitHub
          </button>
        </div>
      </div>

      <div className="mt-6 text-center text-sm text-white/70">
        Don&apos;t have an account? <InlineLink href="/register">Register</InlineLink>
      </div>
    </AuthLayout>
  );
}
