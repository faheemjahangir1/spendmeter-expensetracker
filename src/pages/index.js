import Link from "next/link";
import { Button } from "@/components/ui";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function Home() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);

  // Auto redirect if logged in
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (isLoggedIn === "true") {
      router.replace("/dashboard");
    }
  }, [router]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#030303] text-zinc-100 selection:bg-indigo-500/30">
      
      {/* --- NAVBAR --- */}
      <nav className={`fixed top-0 z-50 w-full transition-all duration-300 ${scrolled ? "border-b border-white/10 bg-black/60 backdrop-blur-md py-3" : "bg-transparent py-5"}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="relative">
              <div className="absolute inset-0 bg-indigo-500/20 blur-md rounded-full opacity-0 group-hover:opacity-100 transition duration-500" />
              <img src="/logo.png" className="relative h-9 w-9 object-contain brightness-110" alt="SpendMeter Logo" />
            </div>
            <span className="text-xl font-black tracking-tight text-white">SpendMeter</span>
          </div>
          <div className="hidden items-center gap-8 text-sm font-medium text-zinc-400 md:flex">
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#how-it-works" className="hover:text-white transition">How it works</a>
            <a href="#about" className="hover:text-white transition">Why Us</a>
            <a href="#preview" className="hover:text-white transition">Preview</a>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-zinc-400 hover:text-white transition">Login</Link>
            <Link href="/signup">
              <button className="rounded-full bg-white px-5 py-2 text-sm font-bold text-black hover:bg-zinc-200 transition shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_30px_rgba(255,255,255,0.5)] active:scale-95">
                Get Started
              </button>
            </Link>
          </div>
        </div>
      </nav>

      <main>
        {/* --- HERO SECTION --- */}
        <section className="relative overflow-hidden px-6 pt-24 pb-16 md:pt-32 md:pb-24">
          {/* Gradients */}
          <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 h-[500px] w-full max-w-6xl rounded-full bg-gradient-to-b from-indigo-500/20 to-transparent blur-[120px] opacity-50" />
          <div className="pointer-events-none absolute -right-24 top-1/4 h-64 w-64 rounded-full bg-purple-500/10 blur-[100px]" />
          
          <div className="relative mx-auto max-w-7xl">
            <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
              <div className="max-w-xl animate-fade-in">
                <div className="flex flex-col gap-6 mb-8 group">
                  <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-[10px] font-bold text-indigo-300 w-fit">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_8px_rgba(99,102,241,1)]" />
                    Built with security in mind
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/5 bg-white/5 px-3 py-1 text-xs font-semibold text-zinc-400 w-fit">
                    <span className="h-2 w-2 rounded-full bg-zinc-700" />
                    Secure • Fast • Privacy-first
                  </div>
                </div>
                <h1 className="text-5xl font-bold tracking-tight text-white md:text-7xl leading-[1.05]">
                  Track every rupee. <br />
                  <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                    Control every spend.
                  </span>
                </h1>
                <p className="mt-8 text-lg text-zinc-400 leading-relaxed max-w-lg">
                  Gain total clarity on your finances. SpendMeter provides the simple, secure tools you need to track spending, set budgets, and grow your savings.
                </p>
                <div className="mt-10 flex flex-wrap gap-4">
                  <Link href="/signup">
                    <button className="h-14 rounded-full bg-white px-8 text-base font-bold text-black hover:bg-zinc-200 transition shadow-[0_10px_40px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95">
                      Start Tracking Free
                    </button>
                  </Link>
                  <Link href="/login">
                    <button className="h-14 rounded-full border border-white/10 bg-white/5 px-8 text-base font-bold text-white backdrop-blur-md hover:bg-white/10 transition hover:scale-105 active:scale-95">
                      Watch Demo
                    </button>
                  </Link>
                </div>
                
                {/* Trust Indicators */}
                <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-500">
                  <div className="flex items-center gap-1.5 grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition">
                    <svg className="h-4 w-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                    <span>Secure Authentication</span>
                  </div>
                  <div className="flex items-center gap-1.5 grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition">
                    <svg className="h-4 w-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2a-2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h10a2 2 0 012 2v2M7 10l5 5 5-5"></path></svg>
                    <span>Encrypted Storage</span>
                  </div>
                  <div className="flex items-center gap-1.5 grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition">
                    <svg className="h-4 w-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                    <span>Privacy-focused Design</span>
                  </div>
                </div>
              </div>

              {/* Dashboard Preview Mockup */}
              <div className="relative lg:block animate-fade-in-right">
                {/* Background Glows */}
                <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/20 to-purple-600/20 blur-3xl opacity-50" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[120%] w-[120%] bg-indigo-500/5 blur-[120px] rounded-full" />

                <div className="relative rounded-3xl border border-white/10 bg-[#0A0A0A]/80 p-6 shadow-[0_20px_100px_rgba(0,0,0,0.8)] backdrop-blur-3xl overflow-hidden">
                  {/* Glass highlight */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-white/[0.05] pointer-events-none" />
                  
                  <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
                      <div className="text-sm font-bold text-white/90">Financial Analytics</div>
                    </div>
                    <div className="flex gap-2">
                       <div className="h-6 w-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] text-zinc-400">Monthly</div>
                       <div className="h-6 w-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400">⋮</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-white/5 bg-white/5 p-5 relative overflow-hidden group">
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition duration-500" />
                      <div className="flex justify-between items-start mb-1">
                        <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">Total Balance</div>
                        <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[8px] font-bold text-emerald-400 border border-emerald-500/20">
                          +18% this week
                        </div>
                      </div>
                      <div className="text-2xl font-black text-white">₹1,42,850</div>
                      <div className="mt-2 text-[10px] text-zinc-500 flex items-center gap-1">
                        <span className="text-emerald-400 font-bold">↑ 12.5%</span>
                        <span>vs last month</span>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/5 bg-white/5 p-5 relative overflow-hidden group">
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition duration-500" />
                      <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-1">Monthly Spend</div>
                      <div className="text-2xl font-black text-white">₹38,210</div>
                      <div className="mt-2 text-[10px] text-zinc-500 flex items-center gap-1">
                        <span className="text-rose-400 font-bold">↓ 4.2%</span>
                        <span>vs target</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-4 h-48">
                    {/* Main Chart */}
                    <div className="col-span-2 rounded-2xl border border-white/5 bg-white/5 p-4 relative">
                      <div className="flex justify-between items-center mb-4">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase">Cash Flow</div>
                        <div className="flex gap-1">
                           <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                           <div className="h-1.5 w-1.5 rounded-full bg-zinc-700" />
                        </div>
                      </div>
                      <div className="flex h-28 items-end gap-1.5">
                        {[40, 65, 45, 85, 55, 95, 75, 60, 80, 50, 70, 90].map((h, i) => (
                          <div key={i} className="flex-1 rounded-t-sm bg-indigo-500/20 relative group cursor-pointer">
                            <div 
                              className="absolute bottom-0 left-0 right-0 rounded-t-sm bg-gradient-to-t from-indigo-600 to-indigo-400 transition-all duration-700 group-hover:from-indigo-400 group-hover:to-white shadow-[0_0_15px_rgba(99,102,241,0.3)]" 
                              style={{ height: `${h}%` }} 
                            />
                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black border border-white/10 px-1.5 py-0.5 rounded text-[8px] text-white opacity-0 group-hover:opacity-100 transition whitespace-nowrap z-10">
                              ₹{(h * 500).toLocaleString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* Category Breakdown (Pie Chart Representation) */}
                    <div className="rounded-2xl border border-white/5 bg-white/5 p-4 flex flex-col items-center justify-center">
                      <div className="text-[10px] font-bold text-zinc-500 uppercase mb-4 w-full">Categories</div>
                      <div className="relative h-20 w-20">
                         <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                           <circle cx="18" cy="18" r="15.8" fill="none" stroke="#1f2937" strokeWidth="3.5" />
                           <circle cx="18" cy="18" r="15.8" fill="none" stroke="#6366f1" strokeWidth="3.5" strokeDasharray="45, 100" />
                           <circle cx="18" cy="18" r="15.8" fill="none" stroke="#a855f7" strokeWidth="3.5" strokeDasharray="30, 100" strokeDashoffset="-45" />
                           <circle cx="18" cy="18" r="15.8" fill="none" stroke="#ec4899" strokeWidth="3.5" strokeDasharray="25, 100" strokeDashoffset="-75" />
                         </svg>
                         <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white">40%</div>
                      </div>
                      <div className="mt-4 w-full space-y-1">
                        <div className="flex items-center justify-between text-[8px]">
                           <div className="flex items-center gap-1.5"><div className="h-1.5 w-1.5 rounded-full bg-indigo-500" /> Food</div>
                           <span className="text-white">45%</span>
                        </div>
                        <div className="flex items-center justify-between text-[8px]">
                           <div className="flex items-center gap-1.5"><div className="h-1.5 w-1.5 rounded-full bg-purple-500" /> Rent</div>
                           <span className="text-white">30%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Elements - Recent Transactions */}
                <div className="absolute -top-12 -right-8 w-48 rounded-2xl border border-white/10 bg-black/60 p-4 shadow-2xl backdrop-blur-2xl animate-float-slow z-20">
                  <div className="text-[10px] font-bold text-zinc-500 uppercase mb-3">Recent Transactions</div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between group">
                       <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-lg bg-orange-500/10 flex items-center justify-center text-[10px]">🍔</div>
                          <div>
                             <div className="text-[10px] font-bold text-white">Swiggy</div>
                             <div className="text-[8px] text-zinc-500">Food • 2m ago</div>
                          </div>
                       </div>
                       <div className="text-[10px] font-bold text-rose-400">-₹320</div>
                    </div>
                    <div className="flex items-center justify-between group">
                       <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-lg bg-blue-500/10 flex items-center justify-center text-[10px]">🚗</div>
                          <div>
                             <div className="text-[10px] font-bold text-white">Uber</div>
                             <div className="text-[8px] text-zinc-500">Transport • 1h ago</div>
                          </div>
                       </div>
                       <div className="text-[10px] font-bold text-rose-400">-₹210</div>
                    </div>
                    <div className="flex items-center justify-between group">
                       <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-lg bg-emerald-500/10 flex items-center justify-center text-[10px]">💰</div>
                          <div>
                             <div className="text-[10px] font-bold text-white">Salary</div>
                             <div className="text-[8px] text-zinc-500">Income • 4h ago</div>
                          </div>
                       </div>
                       <div className="text-[10px] font-bold text-emerald-400">+₹85k</div>
                    </div>
                  </div>
                </div>

                {/* Floating Elements - Budget Alert */}
                <div className="absolute -bottom-10 -left-12 w-44 rounded-2xl border border-white/10 bg-black/60 p-4 shadow-2xl backdrop-blur-2xl animate-float-delayed z-20">
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-500 text-sm">⚠️</div>
                    <div className="flex-1">
                      <div className="text-[10px] font-bold text-white">Budget Alert</div>
                      <div className="text-[8px] text-zinc-500 mb-2">Shopping limit reached</div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                         <div className="h-full w-[85%] bg-gradient-to-r from-amber-500 to-rose-500" />
                      </div>
                      <div className="mt-1 flex justify-between text-[8px]">
                         <span className="text-zinc-500">₹8,500</span>
                         <span className="text-amber-500">85% Used</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dashboard layout refined */}
              </div>
            </div>
          </div>
        </section>

        {/* --- FEATURES SECTION --- */}
        <section id="features" className="px-6 py-16 bg-zinc-950/50">
          <div className="mx-auto max-w-7xl">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-semibold text-white md:text-5xl tracking-tight">Everything you need to <br /> scale your wealth.</h2>
              <p className="mt-4 text-zinc-500 font-light">Professional tools for the modern earner.</p>
            </div>
            
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[
                { 
                  title: "Smart Spending Insights", 
                  desc: "Analyze your spending patterns with clear, actionable insights that help you make better financial decisions.", 
                  color: "indigo",
                  icon: (
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                    </svg>
                  )
                },
                { 
                  title: "Receipt Management", 
                  desc: "Upload receipts as images or PDFs and keep all your expenses organized in one place.", 
                  color: "purple",
                  icon: (
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  )
                },
                { 
                  title: "Secure Authentication", 
                  desc: "Your data is protected with encrypted storage, secure login, and privacy-focused design.", 
                  color: "blue",
                  icon: (
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  )
                },
                { 
                  title: "Advanced Filters", 
                  desc: "Quickly find any transaction using powerful search, date filters, and category-based sorting.", 
                  color: "pink",
                  icon: (
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    </svg>
                  )
                },
                { 
                  title: "Real-time Budget Alerts", 
                  desc: "Stay on track with instant alerts when you're close to exceeding your budget limits.", 
                  color: "amber",
                  icon: (
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                  )
                },
                { 
                  title: "Custom Export", 
                  desc: "Download clean CSV reports for personal tracking, budgeting, or financial planning.", 
                  color: "emerald",
                  icon: (
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  )
                },
              ].map((f, i) => (
                <div key={i} className="group relative h-full rounded-2xl border border-white/5 bg-white/5 p-5 transition-all hover:bg-white/[0.08] hover:scale-[1.02] hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
                  <div className={`mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-${f.color}-500/10 text-${f.color}-400 ring-1 ring-white/10 transition-all duration-500 group-hover:scale-110 group-hover:bg-${f.color}-500/20`}>
                    {f.icon}
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                  <p className="text-sm leading-relaxed text-zinc-500 font-light group-hover:text-zinc-400 transition">
                    {f.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* --- HOW IT WORKS SECTION --- */}
        <section id="how-it-works" className="px-6 py-16 relative overflow-hidden">
          <div className="mx-auto max-w-7xl">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-semibold text-white md:text-5xl tracking-tight">Take control in 3 easy steps.</h2>
              <p className="mt-4 text-zinc-500 font-light">Designed to be simple, built to be powerful.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
              {/* Connector lines (Desktop) */}
              <div className="hidden lg:block absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-y-1/2 -z-10" />
              
              {[
                { step: "01", title: "Connect Safely", desc: "Link your bank accounts with secure, read-only authentication. Never share your passwords." },
                { step: "02", title: "Categorize Daily", desc: "Transactions are automatically sorted into clean categories so you can see where every rupee goes." },
                { step: "03", title: "Gain Insights", desc: "Receive weekly summaries and smart alerts that help you optimize your spending habits." },
              ].map((s, i) => (
                <div key={i} className="flex flex-col items-center text-center group">
                  <div className="h-16 w-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xl font-black text-indigo-500 mb-8 transition-all group-hover:scale-110 group-hover:bg-indigo-500 group-hover:text-white group-hover:shadow-[0_0_30px_rgba(99,102,241,0.5)]">
                    {s.step}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-4">{s.title}</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed max-w-[280px]">
                    {s.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* --- WHY US SECTION --- */}
        <section id="about" className="px-6 py-16 border-y border-white/5">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 items-center">
              <div className="relative group overflow-hidden rounded-3xl border border-white/5 bg-white/5 p-12">
                 <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent" />
                 <div className="relative flex flex-col items-center justify-center text-center">
                   <div className="mb-8 rounded-full bg-indigo-500/10 p-6 ring-1 ring-indigo-500/20 group-hover:scale-110 transition duration-500">
                     <svg className="h-20 w-20 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                     </svg>
                   </div>
                   <h3 className="text-3xl font-black text-white mb-4">Privacy is our core.</h3>
                   <p className="text-zinc-500 text-lg leading-relaxed max-w-sm">
                     Your data never leaves our vault. We use zero-knowledge architecture to ensure your financial life stays yours.
                   </p>
                 </div>
              </div>
              <div>
                <h2 className="text-4xl font-semibold text-white mb-6 leading-tight tracking-tight">Why SpendMeter is <br /> the preferred choice.</h2>
                <div className="space-y-8">
                  {[
                    { title: "Privacy-first approach", desc: "We don't sell your data. We don't even look at it. SpendMeter is built on a foundation of total financial privacy." },
                    { title: "Blazing fast performance", desc: "Built with the latest tech to ensure your dashboard loads in milliseconds, no matter the volume of transactions." },
                    { title: "Premium User Experience", desc: "A clean, minimal interface that focuses on what matters: your financial decision-making." },
                    { title: "Reliability & Uptime", desc: "Access your finances anytime, anywhere. Robust cloud infrastructure ensuring 99.9% uptime." }
                  ].map((benefit, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="h-6 w-6 shrink-0 rounded-full bg-indigo-500/20 flex items-center justify-center text-xs text-indigo-400">✓</div>
                      <div>
                        <h4 className="font-bold text-white mb-1">{benefit.title}</h4>
                        <p className="text-sm text-zinc-500">{benefit.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- PRODUCT PREVIEW SECTION --- */}
        <section id="preview" className="px-6 py-16 bg-gradient-to-b from-zinc-950/50 to-[#030303]">
          <div className="mx-auto max-w-7xl">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-semibold text-white md:text-5xl tracking-tight">The power of professional <br /> financial oversight.</h2>
              <p className="mt-4 text-zinc-500 font-light">Designed for precision, built for speed.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Dashboard Preview */}
              <div className="group rounded-3xl border border-white/5 bg-white/5 p-2 transition-all hover:border-white/10">
                <div className="aspect-video rounded-2xl bg-zinc-900 overflow-hidden relative border border-white/5">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent" />
                  <div className="p-4">
                    <div className="h-2 w-1/3 bg-white/10 rounded-full mb-4" />
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <div className="h-10 bg-white/5 rounded-xl" />
                      <div className="h-10 bg-white/5 rounded-xl" />
                    </div>
                    <div className="h-20 bg-indigo-500/20 rounded-xl" />
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300 bg-black/40 backdrop-blur-sm">
                    <span className="text-white font-semibold flex items-center gap-2">Dashboard Overview <span className="text-xs">↗</span></span>
                  </div>
                </div>
                <div className="p-6">
                  <h4 className="font-bold text-white mb-1">Total Visibility</h4>
                  <p className="text-xs text-zinc-500">Every account, transaction, and goal in one single pane of glass.</p>
                </div>
              </div>

              {/* Transactions Preview */}
              <div className="group rounded-3xl border border-white/5 bg-white/5 p-2 transition-all hover:border-white/10">
                <div className="aspect-video rounded-2xl bg-zinc-900 overflow-hidden relative border border-white/5">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent" />
                  <div className="p-4 space-y-2">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="flex justify-between items-center h-8 bg-white/5 rounded-lg px-3">
                        <div className="h-1.5 w-1/2 bg-white/10 rounded-full" />
                        <div className="h-1.5 w-1/4 bg-white/10 rounded-full" />
                      </div>
                    ))}
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300 bg-black/40 backdrop-blur-sm">
                    <span className="text-white font-semibold flex items-center gap-2">Transactions View <span className="text-xs">↗</span></span>
                  </div>
                </div>
                <div className="p-6">
                  <h4 className="font-bold text-white mb-1">Smart Sorting</h4>
                  <p className="text-xs text-zinc-500">Advanced filtering and lightning-fast search for all your history.</p>
                </div>
              </div>

              {/* Analytics Preview */}
              <div className="group rounded-3xl border border-white/5 bg-white/5 p-2 transition-all hover:border-white/10">
                <div className="aspect-video rounded-2xl bg-zinc-900 overflow-hidden relative border border-white/5">
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent" />
                  <div className="p-4 flex flex-col justify-center items-center h-full">
                     <div className="h-24 w-24 rounded-full border-[10px] border-white/5 border-t-cyan-500/80 animate-[spin_3s_linear_infinite]" />
                     <div className="mt-4 h-2 w-1/2 bg-white/10 rounded-full" />
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300 bg-black/40 backdrop-blur-sm">
                    <span className="text-white font-semibold flex items-center gap-2">Analytics Charts <span className="text-xs">↗</span></span>
                  </div>
                </div>
                <div className="p-6">
                  <h4 className="font-bold text-white mb-1">Deep Analytics</h4>
                  <p className="text-xs text-zinc-500">Visualization that transforms raw data into actionable insights.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 py-32 relative overflow-hidden">
          <div className="mx-auto max-w-5xl rounded-[3rem] bg-indigo-600 p-12 text-center relative overflow-hidden shadow-[0_40px_100px_rgba(99,102,241,0.2)] md:p-24">
            {/* Subtle gloss/texture */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
            
            <h2 className="relative text-4xl font-extrabold text-white md:text-6xl mb-8 tracking-tight">
              Ready to take <br /> total control?
            </h2>
            <p className="relative mx-auto max-w-xl text-lg text-white/70 mb-12">
              Join thousands of users who have simplified their financial life with SpendMeter. Secure, private, and always free to start.
            </p>
            <div className="relative flex justify-center gap-4">
              <Link href="/signup">
                <button className="h-16 px-10 rounded-full bg-white text-lg font-bold text-black border-none hover:scale-105 hover:bg-zinc-100 transition shadow-2xl">
                   Start Tracking Free
                </button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* --- FOOTER --- */}
      <footer className="border-t border-white/5 py-12 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-6 group cursor-pointer">
                <img src="/logo.png" className="h-9 w-9 object-contain brightness-110" alt="SpendMeter Logo" />
                <span className="text-xl font-black text-white">SpendMeter</span>
              </div>
              <p className="text-zinc-500 text-sm max-w-xs mb-6">
                Secure, transparent, and intelligent financial tracking for professionals and everyday users.
              </p>
              <div className="flex gap-4">
                <a href="https://github.com" className="h-10 w-10 flex items-center justify-center rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition text-white">
                   <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                </a>
                <a href="https://linkedin.com" className="h-10 w-10 flex items-center justify-center rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition text-white">
                   <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                </a>
              </div>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-6">Product</h4>
              <ul className="space-y-4 text-sm text-zinc-500">
                <li><a href="#features" className="hover:text-white transition">Features</a></li>
                <li><a href="#preview" className="hover:text-white transition">Live Demo</a></li>
                <li><a href="#" className="hover:text-white transition">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-6">Support</h4>
              <ul className="space-y-4 text-sm text-zinc-500">
                <li><a href="/contact" className="hover:text-white transition">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between border-t border-white/5 pt-8 gap-4 opacity-50">
            <p className="text-[10px] uppercase tracking-widest text-zinc-400 font-medium">© 2026 SpendMeter. All rights reserved.</p>
            <div className="flex gap-6 text-sm text-zinc-600">
               <span>Made with ♥ for Financial Freedom</span>
            </div>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        
        body {
          font-family: 'Inter', sans-serif;
        }

        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fade-in-right {
          from { opacity: 0; transform: translateX(40px); }
          to { opacity: 1; transform: translateX(0); }
        }

        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0); }
          50% { transform: translateY(-15px) rotate(1deg); }
        }

        @keyframes float-delayed {
          0%, 100% { transform: translateY(0) rotate(0); }
          50% { transform: translateY(-12px) rotate(-1deg); }
        }

        .animate-float-slow {
          animation: float 6s ease-in-out infinite;
        }

        .animate-float-delayed {
          animation: float-delayed 7s ease-in-out infinite 1s;
        }

        .animate-fade-in {
          animation: fade-in 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .animate-fade-in-right {
          animation: fade-in-right 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .animate-bounce-slow {
          animation: bounce-slow 4s ease-in-out infinite;
        }

        html {
          scroll-behavior: smooth;
        }
      `}</style>
    </div>
  );
}
