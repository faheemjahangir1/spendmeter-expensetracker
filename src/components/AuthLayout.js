export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-950 text-white">
      {/* gradient background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(1200px_circle_at_20%_10%,rgba(56,189,248,0.35),transparent_55%),radial-gradient(1000px_circle_at_80%_20%,rgba(168,85,247,0.30),transparent_55%),radial-gradient(900px_circle_at_60%_90%,rgba(34,197,94,0.18),transparent_55%)]" />
      {/* animated blobs */}
      <div className="pointer-events-none absolute -left-28 top-24 h-72 w-72 animate-[float_9s_ease-in-out_infinite] rounded-full bg-sky-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 top-10 h-80 w-80 animate-[float_11s_ease-in-out_infinite] rounded-full bg-fuchsia-500/20 blur-3xl [animation-delay:-2s]" />
      <div className="pointer-events-none absolute left-1/2 top-[70%] h-72 w-72 -translate-x-1/2 animate-[float_10s_ease-in-out_infinite] rounded-full bg-emerald-500/15 blur-3xl [animation-delay:-4s]" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-[0_20px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl">
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-4 group">
                <div className="relative">
                  <div className="absolute inset-0 bg-indigo-500/20 blur-md rounded-full opacity-0 group-hover:opacity-100 transition duration-500" />
                  <img src="/logo.png" className="relative h-9 w-9 object-contain brightness-110" alt="SpendMeter Logo" />
                </div>
                <span className="text-xl font-black tracking-tighter text-white uppercase tracking-widest">SpendMeter</span>
              </div>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h1>
              {subtitle ? <p className="mt-1 text-sm text-white/70">{subtitle}</p> : null}
            </div>
            {children}
          </div>
          <p className="mt-6 text-center text-xs text-white/50">
            Secure sign-in • Budgeting • Analytics
          </p>
        </div>
      </div>

      <style jsx global>{`
        @keyframes float {
          0% { transform: translate3d(0,0,0); }
          50% { transform: translate3d(0,-14px,0); }
          100% { transform: translate3d(0,0,0); }
        }
      `}</style>
    </div>
  );
}

