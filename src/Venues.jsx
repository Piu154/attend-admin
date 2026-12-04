import { useMemo, useState } from "react";
import { Copy, Plus, Search } from "lucide-react";
import { api } from "./api";
import { useToast } from "./ui/Toast";
import Badge from "./ui/Badge";
import Modal from "./ui/Modal";
import NewVenue from "./NewVenue";
import { PAY, PLANS, STATUS, niceDate, rupees } from "./lib";

function Meter({ label, used, limit }) {
  const over = used > limit;
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs font-bold">
        <span className="text-muted">{label}</span>
        <span className={over ? "text-danger" : ""}>
          {used} / {limit}
          {over ? " · over" : ""}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-line">
        <div
          className={
            "h-full rounded-full " + (over ? "bg-danger" : "bg-accent")
          }
          style={{
            width: Math.min(100, (used / Math.max(1, limit)) * 100) + "%",
          }}
        />
      </div>
    </div>
  );
}

// shown when the setup email could not be sent: the admin passes the link on by hand
export function SetupLink({ info, onClose }) {
  const toast = useToast();
  async function copy() {
    try {
      await navigator.clipboard.writeText(info.link);
      toast("Link copied");
    } catch {
      toast("Could not copy. Select the link and copy it by hand.", "bad");
    }
  }
  return (
    <Modal onClose={onClose}>
      <h2 className="text-2xl font-extrabold tracking-tight">
        Approved, but the email did not go out
      </h2>
      <p className="mt-2 text-sm text-muted">
        {info.venue.name} is approved. The setup email to{" "}
        <b className="text-ink">{info.venue.email}</b> could not be sent
        {info.error ? ` (${info.error})` : ""}. Send this link to them yourself.
        It works once and expires in 48 hours.
      </p>
      <p className="mt-4 break-all rounded-2xl bg-bg p-4 font-mono text-sm font-bold">
        {info.link}
      </p>
      <div className="mt-6 flex justify-end gap-2">
        <button
          onClick={copy}
          className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-bold hover:border-accent"
        >
          <Copy size={16} /> Copy link
        </button>
        <button
          onClick={onClose}
          className="rounded-xl bg-accent px-5 py-2.5 text-sm font-extrabold text-on-accent"
        >
          Done
        </button>
      </div>
    </Modal>
  );
}

const btn =
  "rounded-xl px-3.5 py-2 text-sm font-bold transition disabled:opacity-50";
const ghost = btn + " border border-line bg-card hover:border-accent";
const solid = btn + " bg-accent text-on-accent hover:bg-accent-dark";

export default function Venues({
  data,
  error,
  reload,
  adminKey,
  onLocked,
  onOpen,
}) {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [busyId, setBusyId] = useState("");
  const [creating, setCreating] = useState(false);
  const [link, setLink] = useState(null);

  const venues = data?.venues || [];
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return venues.filter(
      (v) =>
        (filter === "all" || v.status === filter) &&
        (!term ||
          `${v.name} ${v.email} ${v.ownerName || ""} ${v.slug || ""}`
            .toLowerCase()
            .includes(term)),
    );
  }, [venues, q, filter]);
  const count = (s) =>
    s === "all" ? venues.length : venues.filter((v) => v.status === s).length;

  // one helper for every button: call the API, show a toast, refresh the list
  async function run(id, path, options, message) {
    setBusyId(id);
    try {
      await api(path, { ...options, adminKey });
      toast(message);
      await reload();
    } catch (e) {
      if (e.status === 401) onLocked();
      else toast(e.message, "bad");
    } finally {
      setBusyId("");
    }
  }

  // send the owner the setup email again (the older link stops working)
  async function resendSetup(v) {
    setBusyId(v.id);
    try {
      const res = await api(`/admin/venues/${v.id}/invite`, {
        method: "POST",
        adminKey,
      });
      await reload();
      if (res.emailSent) toast(`Setup email sent again to ${v.email}`);
      else setLink({ venue: v, link: res.setupLink, error: res.emailError });
    } catch (e) {
      if (e.status === 401) onLocked();
      else toast(e.message, "bad");
    } finally {
      setBusyId("");
    }
  }

  const status = (v, action, message) =>
    run(
      v.id,
      `/admin/restaurants/${v.id}/${action}`,
      { method: "PATCH" },
      message,
    );
  const suspend = (v) =>
    window.confirm(
      `Suspend ${v.name}? All of its QR codes and its staff screens stop working immediately.`,
    ) && status(v, "suspend", `${v.name} suspended`);

  return (
    <div className="rise">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Venues</h1>
          <p className="mt-1 text-muted">
            New applications and the restaurants you have onboarded.
          </p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className={solid + " inline-flex items-center gap-2"}
        >
          <Plus size={18} /> New venue
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            ["all", "All"],
            ["approved", "Active"],
            ["pending", "Pending"],
            ["suspended", "Suspended"],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={
                "rounded-full px-4 py-2 text-sm font-bold transition " +
                (filter === key
                  ? "bg-accent text-on-accent"
                  : "border border-line bg-card text-muted hover:text-ink")
              }
            >
              {label} <span className="opacity-70">{count(key)}</span>
            </button>
          ))}
        </div>
        <label className="relative ml-auto w-full sm:w-64">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search venues"
            className="h-11 w-full rounded-full border border-line bg-card pl-10 pr-4 text-sm outline-none focus:border-accent"
          />
        </label>
      </div>

      {error && (
        <p className="mt-4 rounded-2xl bg-danger-soft p-3 font-bold text-danger">
          {error}
        </p>
      )}
      {!data && !error && <p className="mt-8 text-muted">Loading…</p>}
      {data && list.length === 0 && (
        <p className="mt-10 text-center text-muted">
          {venues.length === 0
            ? "No venues yet. Applications from the registration form appear here."
            : "No venues match."}
        </p>
      )}

      <div className="mt-5 grid gap-4">
        {list.map((v) => {
          const [statusLabel, statusTone] = STATUS[v.status];
          const [payLabel, payTone] = PAY[v.payment];
          const mall = v.tenantType === "MALL_FOOD_COURT";
          const busy = busyId === v.id;
          const owes = v.status === "approved" && v.payment !== "paid";
          // a new (or rejected) application only has the review page, nothing else yet
          const reviewing = v.status === "pending" || v.status === "rejected";
          return (
            <article
              key={v.id}
              className={
                "rounded-3xl border bg-card p-5 shadow-sm " +
                (v.status === "pending" ? "border-warn/50 " : "border-line ") +
                (v.status === "suspended" || v.status === "rejected"
                  ? "opacity-80"
                  : "")
              }
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-lg font-extrabold text-accent">
                    {v.name[0]}
                  </span>
                  <div>
                    <h3 className="flex flex-wrap items-center gap-2 text-lg font-extrabold">
                      {v.name}{" "}
                      <Badge tone={statusTone}>
                        {v.status === "pending"
                          ? "New application"
                          : statusLabel}
                      </Badge>
                    </h3>
                    <p className="text-sm text-muted">
                      {mall ? "Mall food court" : "Restaurant"} · {v.email}
                      {v.slug ? ` · /${v.slug}` : ""}
                    </p>
                    {(v.ownerName || v.phone || v.address) && (
                      <p className="mt-0.5 text-sm text-muted">
                        {v.ownerName ? `Owner: ${v.ownerName}` : ""}
                        {v.phone ? ` · ${v.phone}` : ""}
                        {v.address ? ` · ${v.address}` : ""}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-extrabold tracking-tight">
                    {rupees(v.bill.total)}
                  </p>
                  <p className="text-xs text-muted">
                    per month
                    {v.bill.extraTables > 0 &&
                      ` · ${rupees(v.bill.base)} + ${v.bill.extraTables} extra tables`}
                    {v.bill.extraBranches > 0 &&
                      ` · ${v.bill.extraBranches} extra branch`}
                  </p>
                </div>
              </div>

              {!reviewing && (
                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  <Meter
                    label="Branches"
                    used={v.usage.branches}
                    limit={v.usage.includedBranches}
                  />
                  <Meter
                    label="Active tables"
                    used={v.usage.activeTables}
                    limit={v.usage.includedTables}
                  />
                  <div>
                    <p className="text-xs font-bold text-muted">
                      Open requests
                    </p>
                    <p className="text-lg font-extrabold leading-tight">
                      {v.usage.openRequests}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                {!reviewing && (
                  <Badge tone={payTone}>
                    {payLabel}
                    {v.payment === "paid" && v.paidUntil
                      ? " until " + niceDate(v.paidUntil)
                      : ""}
                  </Badge>
                )}
                {owes && (
                  <span className="text-sm font-extrabold text-danger">
                    {rupees(v.bill.total)} pending
                  </span>
                )}
                {v.status === "approved" && (
                  <Badge tone={v.accountReady ? "ok" : "warn"}>
                    {v.accountReady
                      ? "Owner account ready"
                      : "Waiting for owner to set a password"}
                  </Badge>
                )}
                {!reviewing && (
                  <select
                    value={v.planTier}
                    disabled={busy}
                    aria-label={`Plan for ${v.name}`}
                    onChange={(e) =>
                      run(
                        v.id,
                        `/admin/venues/${v.id}`,
                        { method: "PATCH", body: { planTier: e.target.value } },
                        "Plan updated",
                      )
                    }
                    className="rounded-xl border border-line bg-card px-3 py-2 text-sm font-bold"
                  >
                    {PLANS[v.tenantType].map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                )}
                <span className="flex-1" />

                {reviewing && (
                  <button className={solid} onClick={() => onOpen(v)}>
                    Review application
                  </button>
                )}

                {!reviewing && (
                  <button className={ghost} onClick={() => onOpen(v)}>
                    Branches &amp; QR codes
                  </button>
                )}
                {v.status === "approved" && !v.accountReady && (
                  <button
                    className={ghost}
                    disabled={busy}
                    onClick={() => resendSetup(v)}
                  >
                    {v.invitedAt ? "Resend setup email" : "Send setup email"}
                  </button>
                )}
                {!reviewing &&
                  (v.payment === "paid" ? (
                    <button
                      className={ghost}
                      disabled={busy}
                      onClick={() =>
                        run(
                          v.id,
                          `/admin/venues/${v.id}/payment`,
                          { method: "PATCH", body: { action: "due" } },
                          "Marked as unpaid",
                        )
                      }
                    >
                      Mark unpaid
                    </button>
                  ) : (
                    <button
                      className={ghost}
                      disabled={busy}
                      onClick={() =>
                        run(
                          v.id,
                          `/admin/venues/${v.id}/payment`,
                          { method: "PATCH", body: { action: "paid" } },
                          "Marked as paid for 1 month",
                        )
                      }
                    >
                      Mark as paid
                    </button>
                  ))}
                {v.status === "approved" && (
                  <button
                    className={ghost}
                    disabled={busy}
                    onClick={() => suspend(v)}
                  >
                    Suspend
                  </button>
                )}
                {v.status === "suspended" && (
                  <button
                    className={solid}
                    disabled={busy}
                    onClick={() =>
                      status(v, "approve", `${v.name} is active again`)
                    }
                  >
                    Reactivate
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {creating && (
        <NewVenue
          adminKey={adminKey}
          onLocked={onLocked}
          onClose={() => setCreating(false)}
          onCreated={async (venue) => {
            setCreating(false);
            await reload();
            toast(`${venue.name} created`);
            onOpen(venue);
          }}
        />
      )}
      {link && <SetupLink info={link} onClose={() => setLink(null)} />}
    </div>
  );
}
