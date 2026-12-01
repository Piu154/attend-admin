import { LogOut, ShieldCheck } from "lucide-react";
import { useState } from "react";
const API_URL = "http://localhost:3001/api";

async function api(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}
function Login({ onLogin }) {
  const [mode, setMode] = useState("login");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");


  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");

    try {
      if (mode === "register") {
        await api("/admin-auth/bootstrap", {
          method: "POST",
          body: {
            fullName: fullName.trim(),
            email: email.trim(),
            password,
        
          },
        });

        setSuccess("Admin account created successfully! You can now sign in.");

        setPassword("");
     
        setFullName("");
        setMode("login");
      } else {
        const result = await api("/admin-auth/login", {
          method: "POST",
          body: {
            email: email.trim(),
            password,
          },
        });

        onLogin(result.admin || result.user || result);
      }
    } catch (err) {
      setError(
        err.message ||
          (mode === "register"
            ? "Unable to create admin account."
            : "Unable to sign in."),
      );
    } finally {
      setBusy(false);
    }
  }

  const isRegister = mode === "register";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F7FB] px-5 py-10">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-orange-100/80 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-100/80 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-[0_25px_90px_rgba(15,23,42,0.10)] md:grid-cols-2">
        {/* LEFT PANEL */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#111C32] p-10 text-white md:flex">
          <div className="relative z-10 flex items-center gap-3">
            <LogOut size={38} />
            <div>
              <p className="text-xl font-extrabold tracking-tight">ATTEND</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">
                Platform management
              </p>
            </div>
          </div>

          <div className="relative z-10 py-12">
            <span className="mb-5 inline-flex rounded-full border border-orange-400/30 bg-orange-500/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-orange-300">
              ADMIN PORTAL
            </span>

            <h1 className="max-w-sm text-4xl font-extrabold leading-tight tracking-tight">
              Manage your platform.
              <span className="text-orange-400"> One place.</span>
            </h1>

            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
              Manage venues, administrator accounts and platform operations
              through your central administration workspace.
            </p>

            <div className="mt-9 grid gap-4">
              {[
                "Centralized venue management",
                "Administrator access control",
                "Secure account management",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-400/15 text-emerald-400">
                    ✓
                  </span>
                  <span className="text-sm font-medium text-slate-300">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-xs text-slate-500">
            ATTEND Platform Administration
          </p>

          <div className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full border-[45px] border-white/[0.03]" />
          <div className="absolute -right-16 top-20 h-52 w-52 rounded-full bg-orange-500/10 blur-3xl" />
        </div>

        {/* AUTH FORM */}
        <div className="flex items-center justify-center p-7 sm:p-12 lg:p-14">
          <form onSubmit={submit} className="w-full max-w-sm">
            <div className="mb-9 flex items-center justify-between md:hidden">
              <LogOut size={38} />
              <span className="rounded-full bg-orange-50 px-3 py-1.5 text-[10px] font-extrabold tracking-widest text-orange-600">
                ADMIN
              </span>
            </div>

            <div className="mb-8">
              <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-orange-50 text-orange-500">
                <ShieldCheck size={28} />
              </div>

              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-orange-500">
                {isRegister ? "Initial setup" : "Welcome back"}
              </p>

              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                {isRegister ? "Create account" : "Sign in"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {isRegister
                  ? "Create your ATTEND platform owner account."
                  : "Enter your administrator credentials to continue."}
              </p>
            </div>

            {isRegister && (
              <div className="mb-5">
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Full name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  autoComplete="name"
                  required
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                />
              </div>
            )}

            <div className="mb-5">
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                autoComplete="username"
                required
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
              />
            </div>

            <div className="mb-5">
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    isRegister ? "Minimum 12 characters" : "Enter your password"
                  }
                  autoComplete={
                    isRegister ? "new-password" : "current-password"
                  }
                  minLength={isRegister ? 12 : undefined}
                  required
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 pr-16 text-sm outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 hover:text-orange-600"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-100 bg-red-50 p-3 text-sm font-medium text-red-600">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-5 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex h-12 w-full items-center justify-center rounded-xl bg-orange-500 text-sm font-extrabold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy
                ? isRegister
                  ? "Creating account..."
                  : "Signing in..."
                : isRegister
                  ? "Create admin account"
                  : "Sign in to dashboard"}
            </button>

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => {
                  setMode(isRegister ? "login" : "register");
                  setError("");
                  setSuccess("");
                  setPassword("");
                
                }}
                className="text-sm font-bold text-orange-600 hover:text-orange-700"
              >
                {isRegister
                  ? "Already registered? Sign in"
                  : "First time here? Create owner account"}
              </button>
            </div>

            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={14} />
              Secure administrator access
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
export default Login;
