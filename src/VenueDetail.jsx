import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Power, Printer, QrCode, Users, Trash2 } from "lucide-react";
import { api } from "./api";
import { useToast } from "./ui/Toast";
import Badge from "./ui/Badge";
import QrSheet from "./QrSheet";

const btn =
  "rounded-xl px-3.5 py-2 text-sm font-bold transition disabled:opacity-50";
const ghost = btn + " border border-line bg-card hover:border-accent";
const solid = btn + " bg-accent text-on-accent hover:bg-accent-dark";

// "1-20" -> 1,2,3...20
// "T01-T12" -> T01...T12
// "A1, A2 B1" -> A1,A2,B1
function parseTables(text) {
  const out = [];

  for (const part of text.split(/[\s,;]+/).filter(Boolean)) {
    const m = part.match(/^(\D*?)(\d+)-(\D*?)(\d+)$/);

    if (m && (m[3] === "" || m[3] === m[1])) {
      const [, prefix, a, , b] = m;
      const from = Number(a);
      const to = Number(b);

      if (to < from || to - from > 199) {
        return {
          error: `The range ${part} is too big. Use up to 200 tables at a time.`,
        };
      }

      const width = a.length > 1 && a.startsWith("0") ? a.length : 0;

      for (let n = from; n <= to; n++) {
        out.push(prefix + String(n).padStart(width, "0"));
      }
    } else {
      out.push(part);
    }
  }

  const numbers = [...new Set(out)];

  if (numbers.length === 0) {
    return { error: "Enter at least one table number." };
  }

  if (numbers.length > 200) {
    return { error: "Add up to 200 tables at a time." };
  }

  return { numbers };
}

// Google review link
function ReviewLink({ venue, call, onSaved }) {
  const toast = useToast();
  const [url, setUrl] = useState(venue.googleReviewUrl || "");
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    setBusy(true);

    try {
      await call(`/admin/venues/${venue.id}`, {
        method: "PATCH",
        body: { googleReviewUrl: url },
      });

      toast(
        url.trim() ? "Google review link saved" : "Google review link removed",
      );

      onSaved();
    } catch (err) {
      toast(err.message, "bad");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={save}
      className="mt-6 rounded-3xl border border-line bg-card p-5"
    >
      <h2 className="font-extrabold">Google review link</h2>

      <p className="text-sm text-muted">
        Customers see a "Rate us on Google" button after their bill is served.
        Leave it empty to hide the button.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://g.page/r/your-restaurant/review"
          className="h-11 min-w-64 flex-1 rounded-xl border border-line bg-bg px-4 text-sm outline-none focus:border-accent"
        />

        <button disabled={busy} className={solid}>
          {busy ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}


function BranchStaff({ branch, call }) {
  const toast = useToast();

  const [staff, setStaff] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [busyStaff, setBusyStaff] = useState("");

  const [form, setForm] = useState({
    name: "",
  });

  // Load staff from backend
  const loadStaff = useCallback(async () => {
    setLoading(true);

    try {
      const data = await call(
        `/admin/branches/${branch.id}/staff`
      );

      setStaff(Array.isArray(data) ? data : []);
    } catch (err) {
      toast(err.message, "bad");
    } finally {
      setLoading(false);
    }
  }, [branch.id, call]);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  // Create staff member
  async function addStaff(e) {
    e.preventDefault();

    const name = form.name.trim();

    if (!name) {
      return toast("Enter employee name", "bad");
    }

    setCreating(true);

    try {
      const created = await call(
        `/admin/branches/${branch.id}/staff`,
        {
          method: "POST",
          body: { name },
        }
      );

      setStaff((prev) => [...prev, created]);

      setForm({ name: "" });
      setShowForm(false);

      toast(`Staff created successfully: ${created.staffId}`);

    } catch (err) {
      toast(err.message, "bad");
    } finally {
      setCreating(false);
    }
  }

  // Activate / deactivate staff
  async function toggleStaff(member) {
    const nextStatus = !member.isActive;

    setBusyStaff(member.id);

    try {
      await call(
        `/admin/staff/${member.staffId}/status`,
        {
          method: "PATCH",
          body: {
            isActive: nextStatus,
          },
        }
      );

      setStaff((prev) =>
        prev.map((s) =>
          s.id === member.id
            ? { ...s, isActive: nextStatus }
            : s
        )
      );

      toast(
        nextStatus
          ? "Staff member activated"
          : "Staff member deactivated"
      );

    } catch (err) {
      toast(err.message, "bad");
    } finally {
      setBusyStaff("");
    }
  }

  const activeCount = staff.filter(
    (s) => s.isActive
  ).length;

  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-line">

      {/* Staff header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-bg p-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-accent/10 p-2.5 text-accent">
            <Users size={20} />
          </div>

          <div>
            <h3 className="font-extrabold">
              Staff management
            </h3>

            <p className="text-xs text-muted">
              {staff.length} employees · {activeCount} active
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className={solid + " inline-flex items-center gap-2"}
        >
          <Users size={16} />
          Add staff
        </button>
      </div>

      {/* Add staff form */}
      {showForm && (
        <form
          onSubmit={addStaff}
          className="border-t border-line p-4"
        >
          <h4 className="font-bold">
            Create staff account
          </h4>

          <p className="mt-1 text-xs text-muted">
            This employee will be assigned to {branch.branchName}.
          </p>

          <div className="mt-4">
            <input
              required
              maxLength={100}
              placeholder="Employee name"
              value={form.name}
              onChange={(e) =>
                setForm({ name: e.target.value })
              }
              className="h-11 w-full rounded-xl border border-line bg-bg px-4 text-sm outline-none focus:border-accent"
            />
          </div>

          <div className="mt-3 rounded-xl bg-bg p-3 text-xs text-muted">
            <p className="mb-1 font-bold text-ink">
              Staff login details
            </p>

            Each employee gets a unique Staff ID.
            All employees in this branch use the shared branch password.
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className={ghost}
              disabled={creating}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={creating}
              className={solid}
            >
              {creating ? "Creating..." : "Create staff ID"}
            </button>
          </div>
        </form>
      )}

      {/* Staff list */}
      <div className="divide-y divide-line">

        {loading ? (
          <div className="px-4 py-9 text-center text-sm text-muted">
            Loading staff members...
          </div>
        ) : staff.length === 0 ? (
          <div className="px-4 py-9 text-center">
            <Users size={28} className="mx-auto text-muted" />

            <p className="mt-3 font-bold">
              No staff members yet
            </p>

            <p className="mt-1 text-sm text-muted">
              Add employees assigned to this branch.
            </p>
          </div>
        ) : (
          staff.map((member) => (
            <div
              key={member.id}
              className="flex flex-wrap items-center gap-3 p-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/10 font-bold text-accent">
                {member.name.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-bold">
                  {member.name}
                </p>

                <p className="mt-1 font-mono text-xs font-bold">
                  {member.staffId}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  tone={member.isActive ? "ok" : "danger"}
                >
                  {member.isActive ? "Active" : "Deactivated"}
                </Badge>

                <button
                  type="button"
                  disabled={busyStaff === member.id}
                  onClick={() => toggleStaff(member)}
                  className={ghost + " inline-flex items-center gap-1.5"}
                >
                  <Power size={14} />

                  {busyStaff === member.id
                    ? "Updating..."
                    : member.isActive
                      ? "Deactivate"
                      : "Activate"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function VenueDetail({
  venue,
  adminKey,
  onBack,
  onLocked,
  reload,
}) {
  const toast = useToast();

  const [branches, setBranches] = useState(null);
  const [error, setError] = useState("");
  const [branchForm, setBranchForm] = useState({
    branchName: "",
    address: "",
  });
  const [tableText, setTableText] = useState({});
  const [busy, setBusy] = useState("");
  const [sheet, setSheet] = useState(null);

  // Frontend-only QR deletion preview
  const [deletedQr, setDeletedQr] = useState({});

  const call = useCallback(
    async (path, options) => {
      try {
        return await api(path, { ...options, adminKey });
      } catch (e) {
        if (e.status === 401) onLocked();
        throw e;
      }
    },
    [adminKey, onLocked],
  );

  const load = useCallback(async () => {
    try {
      const b = await call(`/admin/venues/${venue.id}/branches`);

      setBranches(b);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [call, venue.id]);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = async () => {
    await load();
    reload();
  };

  async function guarded(key, fn) {
    setBusy(key);

    try {
      await fn();
    } catch (e) {
      toast(e.message, "bad");
    } finally {
      setBusy("");
    }
  }

  // Add branch
  const addBranch = (e) => {
    e.preventDefault();

    guarded("branch", async () => {
      await call(`/admin/venues/${venue.id}/branches`, {
        method: "POST",
        body: branchForm,
      });

      setBranchForm({
        branchName: "",
        address: "",
      });

      toast("Branch added");
      await refresh();
    });
  };

  // Add tables
  const addTables = (e, branch) => {
    e.preventDefault();

    const parsed = parseTables(tableText[branch.id] || "");

    if (parsed.error) {
      return toast(parsed.error, "bad");
    }

    guarded(branch.id, async () => {
      const res = await call(`/admin/branches/${branch.id}/tables`, {
        method: "POST",
        body: {
          tableNumbers: parsed.numbers,
        },
      });

      setTableText({
        ...tableText,
        [branch.id]: "",
      });

      const skipped = res.skipped.length
        ? ` · ${res.skipped.length} already existed (${res.skipped.join(", ")})`
        : "";

      toast(
        `${res.created.length} table${res.created.length === 1 ? "" : "s"} created${skipped}`,
        res.created.length ? "ok" : "bad",
      );

      if (res.created.length) {
        setSheet({
          venue: res.venue,
          branch: res.branch,
          items: res.created,
        });
      }

      await refresh();
    });
  };

  // Enable/disable table
  const toggleTable = (t) =>
    guarded(t.id, async () => {
      await call(`/admin/tables/${t.id}`, {
        method: "PATCH",
        body: {
          isActive: !t.isActive,
        },
      });

      toast(
        t.isActive
          ? `Table ${t.tableNumber} disabled. Its QR stops working.`
          : `Table ${t.tableNumber} enabled`,
      );

      await refresh();
    });

  // Generate new QR
  const newQr = (t, branch) => {
    if (
      !window.confirm(
        `Create a new QR for table ${t.tableNumber}? The QR already printed for it will stop working.`,
      )
    ) {
      return;
    }

    guarded(t.id, async () => {
      const res = await call(`/admin/tables/${t.id}/qr`, {
        method: "POST",
      });

      setDeletedQr((prev) => ({
        ...prev,
        [t.id]: false,
      }));

      setSheet({
        venue: venue.name,
        branch: branch.branchName,
        items: [
          {
            tableNumber: res.tableNumber,
            qr: res.qr,
          },
        ],
      });
    });
  };

  // Delete QR - frontend preview only
  const deleteQr = (table) => {
    const confirmed = window.confirm(
      `Delete the QR code for table ${table.tableNumber}? The table itself will remain active.`,
    );

    if (!confirmed) return;

    setDeletedQr((prev) => ({
      ...prev,
      [table.id]: true,
    }));

    toast("QR marked as deleted in frontend preview");
  };

  // Print all table QR codes
  const printSheet = (branch) => {
    const active = branch.tables.filter((t) => t.isActive).length;

    if (active === 0) {
      return toast("This branch has no active tables.", "bad");
    }

    const ok = window.confirm(
      `Create NEW QR codes for all ${active} active tables of ${branch.branchName}?\n\nEvery QR already printed for these tables will stop working, so only do this when you are about to print and replace them.`,
    );

    if (!ok) return;

    guarded(branch.id, async () => {
      const res = await call(`/admin/branches/${branch.id}/qr-sheet`, {
        method: "POST",
      });

      setSheet({
        venue: res.venue,
        branch: res.branch,
        items: res.items,
        note: "all active tables",
      });
    });
  };

  const activeTotal = branches
    ? branches.reduce(
        (n, b) => n + b.tables.filter((t) => t.isActive).length,
        0,
      )
    : 0;

  const limit = venue.usage.includedTables;

  return (
    <div className="rise">
      <button
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-muted hover:text-ink"
      >
        <ArrowLeft size={16} />
        All venues
      </button>

      {/* Venue header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {venue.name}
          </h1>

          <p className="mt-1 text-muted">
            {venue.planLabel} · {venue.email}
          </p>
        </div>

        {branches && (
          <div className="text-right">
            <p
              className={
                "text-3xl font-extrabold tracking-tight " +
                (activeTotal > limit ? "text-danger" : "")
              }
            >
              {activeTotal} / {limit}
            </p>

            <p className="text-xs text-muted">
              active tables included in the plan
            </p>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-4 rounded-2xl bg-danger-soft p-3 font-bold text-danger">
          {error}
        </p>
      )}

      <ReviewLink venue={venue} call={call} onSaved={reload} />

      {!branches && !error && <p className="mt-8 text-muted">Loading…</p>}

      {/* Add branch */}
      {branches && (
        <form
          onSubmit={addBranch}
          className="mt-6 rounded-3xl border border-line bg-card p-5"
        >
          <h2 className="font-extrabold">Add a branch</h2>

          <div className="mt-3 flex flex-wrap gap-2">
            <input
              placeholder="Branch name, e.g. Park Street"
              value={branchForm.branchName}
              onChange={(e) =>
                setBranchForm({
                  ...branchForm,
                  branchName: e.target.value,
                })
              }
              required
              className="h-11 min-w-48 flex-1 rounded-xl border border-line bg-bg px-4 text-sm outline-none focus:border-accent"
            />

            <input
              placeholder="Address"
              value={branchForm.address}
              onChange={(e) =>
                setBranchForm({
                  ...branchForm,
                  address: e.target.value,
                })
              }
              required
              className="h-11 min-w-48 flex-[2] rounded-xl border border-line bg-bg px-4 text-sm outline-none focus:border-accent"
            />

            <button disabled={busy === "branch"} className={solid}>
              Add branch
            </button>
          </div>
        </form>
      )}

      {/* Branch list */}
      {branches?.map((b) => (
        <section
          key={b.id}
          className="mt-5 rounded-3xl border border-line bg-card p-5 shadow-sm"
        >
          {/* Branch header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">
                {b.branchName}
              </h2>

              <p className="mt-1 font-mono text-xs font-bold text-accent">
                Branch ID: {b.id}
              </p>

              <p className="text-sm text-muted">
                {b.address} · {b.tables.filter((t) => t.isActive).length} active
                of {b.tables.length} tables
              </p>
            </div>

            <button
              type="button"
              className={ghost + " inline-flex items-center gap-2"}
              disabled={busy === b.id}
              onClick={() => printSheet(b)}
            >
              <Printer size={16} />
              Print QR sheet
            </button>
          </div>

          {/* Individual staff management for this branch */}
         <BranchStaff branch={b} call={call} />

          {/* Tables and QR codes */}
          {b.tables.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {b.tables.map((t) => (
                <div
                  key={t.id}
                  className={
                    "rounded-2xl border p-3.5 " +
                    (t.isActive ? "border-line" : "border-line bg-bg")
                  }
                >
                  <p
                    className={
                      "text-2xl font-extrabold tracking-tight " +
                      (t.isActive ? "" : "text-muted line-through")
                    }
                  >
                    {t.tableNumber}
                  </p>

                  <p
                    className={
                      "text-xs font-bold " +
                      (t.isActive ? "text-ok" : "text-danger")
                    }
                  >
                    {t.isActive ? "Active" : "Disabled"}
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-bold hover:border-accent"
                      disabled={busy === t.id}
                      onClick={() => newQr(t, b)}
                    >
                      <QrCode size={13} />
                      {deletedQr[t.id] ? "Generate QR" : "New QR"}
                    </button>

                    {!deletedQr[t.id] && (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-lg border border-danger/30 px-2.5 py-1.5 text-xs font-bold text-danger"
                        onClick={() => deleteQr(t)}
                      >
                        <Trash2 size={13} />
                        Delete QR
                      </button>
                    )}

                    <button
                      type="button"
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-bold hover:border-accent"
                      disabled={busy === t.id}
                      onClick={() => toggleTable(t)}
                    >
                      {t.isActive ? "Disable" : "Enable"}
                    </button>
                  </div>

                  {deletedQr[t.id] && (
                    <p className="mt-2 text-xs font-bold text-danger">
                      QR deleted in preview
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Add tables */}
          <form onSubmit={(e) => addTables(e, b)} className="mt-4">
            <div className="flex flex-wrap gap-2">
              <input
                placeholder="Table numbers"
                aria-label={`Table numbers for ${b.branchName}`}
                value={tableText[b.id] || ""}
                onChange={(e) =>
                  setTableText({
                    ...tableText,
                    [b.id]: e.target.value,
                  })
                }
                className="h-11 min-w-48 flex-1 rounded-xl border border-line bg-bg px-4 text-sm outline-none focus:border-accent"
              />

              <button disabled={busy === b.id} className={solid}>
                {busy === b.id ? "Working…" : "Add tables + QR codes"}
              </button>
            </div>

            <p className="mt-1.5 text-xs text-muted">
              Examples: 1-20 · A1, A2, B1 · T01-T12. The QR codes appear right
              after, ready to print.
            </p>
          </form>
        </section>
      ))}

      {branches && branches.length === 0 && (
        <p className="mt-8 text-center text-muted">
          No branches yet. Add the first one above.
        </p>
      )}

      {sheet && <QrSheet sheet={sheet} onClose={() => setSheet(null)} />}
    </div>
  );
}
