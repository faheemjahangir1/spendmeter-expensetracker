import { useState } from "react";
import { useRouter } from "next/router";
import AuthLayout from "@/components/AuthLayout";
import { Alert, Button, PasswordInput, TextInput } from "@/components/ui";

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    const emailTrimmed = String(email || "").trim();
    if (!emailTrimmed || !password) {
      setError("Please fill in email and password.");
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
    setLoading(true);
    try {
      // Save user to localStorage
      localStorage.setItem("user", JSON.stringify({ email: emailTrimmed, password }));
      router.push("/login");
    } catch (err) {
      setError("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Create Account" subtitle="Sign up to get started with local auth.">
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
          autoComplete="new-password" 
          placeholder="At least 8 characters" 
          required 
        />
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Creating..." : "Create Account"}
        </Button>
      </form>
      <div className="mt-6 text-center text-sm text-white/70">
        Already have an account? <a href="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">Sign in</a>
      </div>
    </AuthLayout>
  );
}
