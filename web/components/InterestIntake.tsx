"use client";

import { useEffect, useMemo, useState } from "react";

const GFORM: { formId: string; entries: Record<string, string> } = {
  formId: "1FAIpQLSdombPGrTWIGDhTyU78LOFeBuStN7pgXB444CRbrvXamQJVOg",
  entries: {
    name: "entry.876973131",
    qualification: "entry.18229508",
    registration: "entry.777240132",
    phone: "entry.1183082145",
    email: "entry.300437956",
    city: "entry.1131381594",
  },
};

const STORAGE_KEY = "homa_interest_v1";

const ROLES = [
  { id: "care", label: "Care Network partner" },
  { id: "academy", label: "Academy Board / faculty" },
  { id: "fellowship", label: "Fellowship applicant" },
  { id: "training", label: "Training enrolment" },
] as const;

type RoleId = (typeof ROLES)[number]["id"];

type LedgerRow = {
  name: string;
  role: string;
  reference: string;
  note: string;
};

const SAMPLE: LedgerRow = {
  name: "Sample listing",
  role: "Care Network partner",
  reference: "SAMPLE-A",
  note: "Demo row. Not a real person.",
};

function makeReference() {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const bytes = new Uint32Array(6);
  crypto.getRandomValues(bytes);
  let code = "";
  for (let i = 0; i < bytes.length; i += 1) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return `HOMA-INT-${code}`;
}

function readLedger(): LedgerRow[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (row): row is LedgerRow =>
        !!row &&
        typeof row === "object" &&
        typeof (row as LedgerRow).name === "string" &&
        typeof (row as LedgerRow).role === "string" &&
        typeof (row as LedgerRow).reference === "string" &&
        typeof (row as LedgerRow).note === "string",
    );
  } catch {
    return [];
  }
}

export default function InterestIntake() {
  const [role, setRole] = useState<RoleId>("care");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [qualification, setQualification] = useState("");
  const [registration, setRegistration] = useState("");
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [voluntary, setVoluntary] = useState(false);
  const [rows, setRows] = useState<LedgerRow[]>([]);
  const [filter, setFilter] = useState<"all" | RoleId>("all");
  const [issued, setIssued] = useState("");

  useEffect(() => {
    setRows(readLedger());
  }, []);

  const visible = useMemo(() => {
    const stored =
      filter === "all" ? rows : rows.filter((row) => row.role === ROLES.find((r) => r.id === filter)?.label);
    const sampleVisible = filter === "all" || filter === "care";
    return sampleVisible ? [SAMPLE, ...stored] : stored;
  }, [filter, rows]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent || !voluntary) return;

    const roleLabel = ROLES.find((item) => item.id === role)?.label ?? role;
    const reference = makeReference();
    const entry: LedgerRow = {
      name: name.trim(),
      role: roleLabel,
      reference,
      note: note.trim(),
    };

    const next = [entry, ...readLedger()];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setRows(next);
    setIssued(reference);

    if (GFORM.formId) {
      const payload: Record<string, string> = {
        name: entry.name,
        phone: phone.trim(),
        email: email.trim(),
        city: city.trim(),
        qualification: qualification.trim(),
        registration: registration.trim(),
        note: entry.note,
        role: roleLabel,
        reference,
      };
      const body = new URLSearchParams();
      for (const [field, entryId] of Object.entries(GFORM.entries)) {
        if (!entryId) continue;
        body.set(entryId, payload[field] ?? "");
      }
      body.set(
        "entry.1291473398",
        `Website /doctor-interest | Role: ${roleLabel} | Ref: ${reference} | Note: ${entry.note}`,
      );
      try {
        await fetch(`https://docs.google.com/forms/d/e/${GFORM.formId}/formResponse`, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body,
        });
      } catch {
        /* listing is already saved locally */
      }
    }

    setName("");
    setPhone("");
    setEmail("");
    setCity("");
    setQualification("");
    setRegistration("");
    setNote("");
    setConsent(false);
    setVoluntary(false);
  }

  const ready = consent && voluntary;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 text-slate-900">
      <h1 className="text-2xl font-semibold tracking-tight">Qualified Doctors — Register Interest</h1>
      <p className="mt-2 text-sm text-slate-600">
        One form for four ways to take part. A listing is optional and can be removed on request.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <fieldset>
          <legend className="text-sm font-medium">Role</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {ROLES.map((item) => (
              <label
                key={item.id}
                className={`flex cursor-pointer items-center gap-2 rounded border px-3 py-2 text-sm ${
                  role === item.id ? "border-slate-900 bg-slate-50" : "border-slate-200"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={item.id}
                  checked={role === item.id}
                  onChange={() => setRole(item.id)}
                />
                {item.label}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block text-sm">
          Name
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          Phone
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          Email
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          City
          <input
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          Qualification
          <input
            required
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          Council registration (optional)
          <input
            value={registration}
            onChange={(e) => setRegistration(e.target.value)}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          />
          <span className="mt-1 block text-xs text-slate-500">
            Kept for verification only. It is not shown on the public list.
          </span>
        </label>
        <label className="block text-sm">
          Short note
          <textarea
            required
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>

        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>I consent to be contacted about this expression of interest.</span>
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={voluntary} onChange={(e) => setVoluntary(e.target.checked)} />
          <span>Listing is voluntary and I can ask for removal anytime.</span>
        </label>

        <button
          type="submit"
          disabled={!ready}
          className="rounded bg-slate-900 px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          Submit
        </button>
        {issued ? (
          <p className="text-sm font-medium">
            Reference: <span className="font-mono">{issued}</span>
          </p>
        ) : null}
      </form>

      <section className="mt-12">
        <h2 className="text-lg font-semibold">Your submissions (saved on this device only)</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <FilterChip active={filter === "all"} onClick={() => setFilter("all")} label="All" />
          {ROLES.map((item) => (
            <FilterChip
              key={item.id}
              active={filter === item.id}
              onClick={() => setFilter(item.id)}
              label={item.label}
            />
          ))}
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="py-2 pr-3 font-medium">Name</th>
                <th className="py-2 pr-3 font-medium">Role</th>
                <th className="py-2 pr-3 font-medium">Reference</th>
                <th className="py-2 font-medium">Note</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.reference} className="border-b border-slate-100">
                  <td className="py-2 pr-3">{row.name}</td>
                  <td className="py-2 pr-3">{row.role}</td>
                  <td className="py-2 pr-3 font-mono">{row.reference}</td>
                  <td className="py-2">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function FilterChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs ${
        active ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300"
      }`}
    >
      {label}
    </button>
  );
}
