import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Users,
  UserRound,
  ShieldCheck,
} from "lucide-react";

import { api } from "./api";
import Logo from "./ui/Logo";
import Overview from "./Overview";
import Venues from "./Venues";
import VenueDetail from "./VenueDetail";
import ApplicationReview from './ApplicationReview';
import PartnerRegistrationSuccess from "./pages/PartnerRegistrationSuccess";
import PartnerRegistration from "./pages/PartnerRegistration";

const NAV = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "venues", label: "Venues", icon: Building2 },
  { key: "admins", label: "Admin Users", icon: Users, superAdminOnly: true },
  { key: "account", label: "My Account", icon: UserRound },
];

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const result = await api("/admin-auth/login", {
        method: "POST",
        body: { email: email.trim(), password },
      });

      onLogin(result.user || result.admin || result);
    } catch (err) {
      setError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F7FB] px-5 py-10">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-orange-100/80 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-100/80 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-[0_25px_90px_rgba(15,23,42,0.10)] md:grid-cols-2">
        {/* LEFT PANEL */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#111C32] p-10 text-white md:flex">
          <div className="relative z-10 flex items-center gap-3">
            <Logo size={38} />
          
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

        {/* LOGIN FORM */}
        <div className="flex items-center justify-center p-7 sm:p-12 lg:p-14">
          <form onSubmit={submit} className="w-full max-w-sm">
            <div className="mb-9 flex items-center justify-between md:hidden">
              <Logo size={38} />
              <span className="rounded-full bg-orange-50 px-3 py-1.5 text-[10px] font-extrabold tracking-widest text-orange-600">
                ADMIN
              </span>
            </div>

            <div className="mb-8">
              <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-orange-50 text-orange-500">
                <ShieldCheck size={28} />
              </div>

              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-orange-500">
                Welcome back
              </p>

              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                Sign in
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Enter your administrator credentials to continue.
              </p>
            </div>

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
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-bold text-slate-700">
                  Password
                </label>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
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

            <button
              type="submit"
              disabled={busy}
              className="flex h-12 w-full items-center justify-center rounded-xl bg-orange-500 text-sm font-extrabold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Signing in..." : "Sign in to dashboard"}
            </button>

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

export default function App() {

  const [user, setUser] = useState(null);
  const [partnerPage, setPartnerPage] = useState(
  window.location.pathname
);
  const [checking, setChecking] = useState(true);
  const [page, setPage] = useState("overview");
  const [openVenue, setOpenVenue] = useState(null);
  const [menu, setMenu] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [logoutBusy, setLogoutBusy] = useState(false);

  const role = user?.role || user?.adminRole || "";
  const isSuperAdmin = role === "SUPER_ADMIN";

  const lock = useCallback(() => {
    setUser(null);
    setData(null);
    setOpenVenue(null);
    setPage("overview");
  }, []);

 const reload = useCallback(async () => {
  try {
    const fresh = await api("/admin/venues");
    setData(fresh);
    setError("");
    return fresh;
  } catch (e) {
    if (e.status === 401) {
      lock();
    } else {
      setError(e.message);
    }
    return null;
  }
}, [lock]);
useEffect(() => {
  const handlePopState = () => {
    setPartnerPage(window.location.pathname);
  };

  window.addEventListener("popstate", handlePopState);

  return () => {
    window.removeEventListener("popstate", handlePopState);
  };
}, []);
  useEffect(() => {
    let mounted = true;

    async function restoreSession() {
      try {
        const result = await api("/admin-auth/me");

        if (mounted) {
          setUser(result.user || result.admin || result);
        }
      } catch {
        if (mounted) setUser(null);
      } finally {
        if (mounted) setChecking(false);
      }
    }

    restoreSession();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (user) reload();
  }, [user, reload]);

  useEffect(() => {
    if (!isSuperAdmin && page === "admins") {
      setPage("overview");
    }
  }, [isSuperAdmin, page]);

  async function logout() {
    setLogoutBusy(true);

    try {
      await api("/admin-auth/logout", { method: "POST" });
    } finally {
      lock();
      setLogoutBusy(false);
    }
  }

  const go = (nextPage) => {
    setPage(nextPage);
    setOpenVenue(null);
    setMenu(false);
  };

  const visibleNav = NAV.filter((item) => !item.superAdminOnly || isSuperAdmin);

  const currentPage = visibleNav.find((item) => item.key === page);
if (
  partnerPage === "/partner/register" ||
  partnerPage === "/partner/registration-success"
) {
  return (
    <>
      {partnerPage === "/partner/register" ? (
        <PartnerRegistration
          onSuccess={() => {
            window.history.pushState(
              {},
              "",
              "/partner/registration-success"
            );
            setPartnerPage("/partner/registration-success");
          }}
        />
      ) : (
        <PartnerRegistrationSuccess />
      )}
    </>
  );
}
  if (checking) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#F5F7FB]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" />
          <p className="text-sm font-semibold text-slate-500">
            Checking your session...
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  const shared = {
    data,
    error,
    reload,
    onLocked: lock,
    onOpen: setOpenVenue,
  };
// Partner registration pages

  return (
    <div className="min-h-screen bg-[#F5F7FB] lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside
        className={
          "fixed inset-y-0 left-0 z-40 flex w-[250px] flex-col bg-[#111C32] px-5 py-6 text-white shadow-2xl transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shadow-none " +
          (menu ? "translate-x-0" : "-translate-x-full")
        }
      >
        <div className="mb-10 flex items-center justify-between px-1">
          <div className="flex items-center gap-3">
            <Logo size={34} />
            {/* <div>
              <p className="text-lg font-extrabold tracking-tight">ATTEND</p>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400">
                Platform control
              </p>
            </div> */}
          </div>

          <button
            onClick={() => setMenu(false)}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white/10 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-500">
          Workspace
        </p>

        <nav className="grid gap-2">
          {visibleNav.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => go(key)}
              className={
                "group flex items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-bold transition-all " +
                (page === key
                  ? "bg-orange-500 text-white shadow-lg shadow-orange-900/30"
                  : "text-slate-400 hover:bg-white/5 hover:text-white")
              }
            >
              <Icon size={19} />
              <span>{label}</span>
              {page === key && <ChevronRight size={15} className="ml-auto" />}
            </button>
          ))}
        </nav>

        <div className="mt-auto">
          <div className="mb-5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-bold text-slate-300">
                {role || "Administrator"}
              </span>
            </div>
            <p className="break-all text-[11px] leading-5 text-slate-500">
              {user.email || "Signed-in administrator"}
            </p>
          </div>

          <button
            onClick={logout}
            disabled={logoutBusy}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/10 text-sm font-bold text-slate-300 transition hover:border-red-400/30 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
          >
            <LogOut size={17} />
            {logoutBusy ? "Signing out..." : "Sign out"}
          </button>

          <p className="mt-5 text-center text-[10px] text-slate-600">
            ATTEND ADMIN • V1.0
          </p>
        </div>
      </aside>

      {menu && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMenu(false)}
        />
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMenu(true)}
              aria-label="Open menu"
              className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              <Menu size={19} />
            </button>

            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>Workspace</span>
                <ChevronRight size={12} />
                <span className="font-semibold text-slate-600">
                  {openVenue ? "Venue details" : currentPage?.label}
                </span>
              </div>

              <h1 className="mt-1 text-base font-extrabold text-slate-900 sm:text-lg">
                {openVenue ? "Venue details" : currentPage?.label || "Overview"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-emerald-700">
                Session active
              </span>
            </div>

            <div className="grid h-10 w-10 place-items-center rounded-full bg-orange-100 text-sm font-extrabold text-orange-700">
              {(user.name || user.email || "A").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1450px] px-5 py-7 sm:px-8 sm:py-9">
                   {openVenue ? (
            openVenue.status === 'pending' || openVenue.status === 'rejected' ? (
              <ApplicationReview
  venue={openVenue}
  onBack={() => setOpenVenue(null)}
  onLocked={lock}
  reload={reload}
  onApproved={setOpenVenue}
/>
            ) : (
              <VenueDetail
  venue={openVenue}
  onBack={() => setOpenVenue(null)}
  onLocked={lock}
  reload={reload}
/>
            )
          ) : page === 'overview' ?  (
            <Overview {...shared} goVenues={() => go("venues")} />
          ) : page === "venues" ? (
            <Venues {...shared} />
          ) : page === "admins" ? (
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                Admin Users
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Admin-user management interface will be connected here.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-extrabold text-slate-900">
                My Account
              </h2>
              <p className="mt-2 text-sm text-slate-500">{user.email}</p>
              <p className="mt-2 text-sm font-semibold text-slate-600">
                Role: {role}
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
