import { useState } from "react";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  Mail,
  MapPin,
  Phone,
  Store,
  User,
} from "lucide-react";
import { api } from "./api";
import { useToast } from "./ui/Toast";
import Badge from "./ui/Badge";
import { SetupLink } from "./Venues";
import { rupees } from "./lib";

const TYPE_LABEL = {
  RESTAURANT: "Restaurant / Café / Food chain",
  MALL_FOOD_COURT: "Mall food court",
};
const btn =
  "rounded-xl px-5 py-3 text-sm font-bold transition disabled:opacity-50";

function Row({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3 py-3.5">
      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
        <Icon size={17} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">
          {label}
        </p>
        <p className="break-words font-bold">{children || "—"}</p>
      </div>
    </div>
  );
}

// The page a new application opens on. Approving it moves on to the venue's details page.
export default function ApplicationReview({
  venue,
  adminKey,
  onBack,
  onLocked,
  reload,
  onApproved,
}) {
  const toast = useToast();
  const [busy, setBusy] = useState("");
  const [link, setLink] = useState(null);
  const rejected = venue.status === "rejected";

  // after approval: refresh the list, then open this venue's details page
  async function openDetails() {
    const fresh = await reload();
    const row = fresh?.venues.find((x) => x.id === venue.id);
    if (row) onApproved(row);
    else onBack();
  }

  async function approve() {
    setBusy("approve");

    try {
      await api(`/admin/restaurants/${venue.id}/approve`, {
        method: "PATCH",
      });

      toast(`${venue.name} approved.`);
      await openDetails();
    } catch (e) {
      if (e.status === 401) onLocked();
      else toast(e.message, "bad");
    } finally {
      setBusy("");
    }
  }
  async function reject() {
    if (!window.confirm(`Reject the application from ${venue.name}?`)) return;
    setBusy("reject");
    try {
      await api(`/admin/restaurants/${venue.id}/reject`, {
        method: "PATCH",
        adminKey,
      });
      toast(`${venue.name} rejected`);
      await reload();
      onBack();
    } catch (e) {
      if (e.status === 401) onLocked();
      else toast(e.message, "bad");
    } finally {
      setBusy("");
    }
  }

  const applied = new Date(venue.createdAt).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="rise">
      <button
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-muted hover:text-ink"
      >
        <ArrowLeft size={16} /> All venues
      </button>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight">{venue.name}</h1>
        <Badge tone={rejected ? "muted" : "warn"}>
          {rejected ? "Rejected" : "New application"}
        </Badge>
      </div>
      <p className="mt-1 text-muted">
        Check the details, then approve or reject this application.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <section className="rounded-3xl border border-line bg-card p-6">
          <h2 className="font-extrabold">Application details</h2>
          <div className="mt-2 divide-y divide-line">
            <Row icon={Store} label="Business type">
              {TYPE_LABEL[venue.tenantType] || venue.tenantType}
            </Row>
            <Row icon={Building2} label="Business name">
              {venue.name}
            </Row>
            <Row icon={User} label="Owner name">
              {venue.ownerName}
            </Row>
            <Row icon={Mail} label="Business email">
              {venue.email}
            </Row>
            <Row icon={Phone} label="Contact number">
              {venue.phone}
            </Row>
            <Row icon={MapPin} label="Business address">
              {venue.address}
            </Row>
            <Row icon={CalendarClock} label="Applied on">
              {applied}
            </Row>
          </div>
        </section>

        <section className="h-fit rounded-3xl border border-line bg-card p-6">
          <h2 className="font-extrabold">
            {rejected
              ? "This application was rejected"
              : "What happens when you approve"}
          </h2>
          <ol className="mt-4 grid gap-3 text-sm">
            {[
              "The venue becomes Active.",
              `A secure setup link is emailed to ${venue.email}. It works once and expires in 48 hours.`,
              "The owner chooses their own password. You never see it.",
            ].map((text, i) => (
              <li key={i} className="flex gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-extrabold text-accent">
                  {i + 1}
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 rounded-2xl bg-bg p-3.5 text-sm">
            Plan: <b>{venue.planLabel}</b> · {rupees(venue.bill.base)} per month
          </p>

          <div className="mt-5 grid gap-2.5">
            <button
              onClick={approve}
              disabled={!!busy}
              className={btn + " bg-accent text-on-accent hover:bg-accent-dark"}
            >
              {busy === "approve"
                ? "Approving…"
                : rejected
                  ? "Approve anyway & email setup link"
                  : "Approve & email setup link"}
            </button>
            {!rejected && (
              <button
                onClick={reject}
                disabled={!!busy}
                className={
                  btn +
                  " border border-line bg-card hover:border-danger hover:text-danger"
                }
              >
                {busy === "reject" ? "Rejecting…" : "Reject application"}
              </button>
            )}
          </div>
        </section>
      </div>

      {link && (
        <SetupLink
          info={link}
          onClose={async () => {
            setLink(null);
            await openDetails();
          }}
        />
      )}
    </div>
  );
}
