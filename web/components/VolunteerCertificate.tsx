"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "next/navigation";

const BLANK = "______________________";

const fieldClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-amber-400 focus:ring-2";

const PRINT_CSS = `
#volunteer-print-root { display: none; }
@page { size: A4 landscape; margin: 8mm; }
@media print {
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #fff !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  body > *:not(#volunteer-print-root) { display: none !important; }
  #volunteer-print-root {
    display: block !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  #volunteer-print-root * {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .volunteer-certificate-sheet {
    max-height: 189mm;
    overflow: hidden;
    box-sizing: border-box;
    page-break-inside: avoid;
    break-inside: avoid;
  }
}
`;

const SIGNATORIES = [
  {
    src: "/images/signatures/sign-vamsee.png",
    alt: "Signature of Dr. P. Vamsee Krishna",
    line: "Dr. P. Vamsee Krishna — Academic Co-Chairman, Asian Institute of Insulin & Metabolic Sciences",
  },
  {
    src: "/images/signatures/sign-basavaraj.png",
    alt: "Signature of Dr. Basawaraj R. Puranik",
    line: "Dr. Basawaraj R. Puranik — Academic Registrar (Training Programs), Asian Institute of Insulin & Metabolic Sciences",
  },
  {
    src: "/images/signatures/sign-muddu.png",
    alt: "Signature of Dr. Muddu Surendra Nehru, MD",
    line: "Dr. Muddu Surendra Nehru, MD — Founder & CEO, HOMA Healthcare Center & Asian Institute of Insulin & Metabolic Sciences",
  },
];

function fieldOrBlank(value: string): string {
  const trimmed = value.trim();
  return trimmed || BLANK;
}

function toDateInputValue(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  return "";
}

function formatLongDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function CertificateSheet({ name, date, id }: { name: string; date: string; id: string }) {
  const displayName = fieldOrBlank(name);
  const displayDate = date.trim() ? formatLongDate(date.trim()) : BLANK;
  const displayId = fieldOrBlank(id);

  return (
    <article className="volunteer-certificate-sheet flex flex-col justify-between border border-emerald-800 bg-white px-6 py-5 text-emerald-900 shadow-sm print:shadow-none">
      <div>
        <div className="flex items-start gap-3">
          <img
            src="/images/homa-logo.png"
            alt="HOMA Healthcare Center logo"
            width={64}
            height={64}
            className="h-16 w-16 shrink-0 object-contain"
          />
          <div className="min-w-0 flex-1 text-center">
            <p className="text-lg font-bold leading-tight tracking-wide text-emerald-900">
              Asian Institute of Insulin &amp; Metabolic Sciences
            </p>
            <p className="mt-1 text-xs leading-snug text-emerald-800">
              A Unit of HOMA Clinics Private Limited — DPIIT Recognised (DIPP275722)
            </p>
            <p className="text-sm font-semibold leading-tight text-emerald-900">HOMA Healthcare Center, Hyderabad</p>
          </div>
        </div>

        <div className="mt-3 border-y border-emerald-800 py-2 text-center">
          <h1 className="text-xl font-bold leading-tight tracking-wide text-emerald-900 md:text-2xl">
            HEALTH VOLUNTEER / ASSISTANT IN HOMA BODY CHECK-UP
          </h1>
          <p className="mt-1 text-sm leading-snug text-emerald-800">
            Anthropometrics: tape, weighing scale and BIA; software entry of DEXA, CT and MRI report values
          </p>
        </div>

        <p className="mx-auto mt-4 max-w-[240mm] text-center text-[15px] leading-relaxed text-emerald-900">
          This is to certify that <span className="font-semibold">{displayName}</span> has successfully completed the HOMA
          Body Check training program on <span className="font-semibold">{displayDate}</span> and demonstrated competence
          in tape, weighing scale and BIA measurements, and in entering DEXA, CT and MRI report values into the HOMA Body
          Check software, to generate a screening printout for the physician.
        </p>

        <p className="mt-3 text-center text-sm text-emerald-900">
          <span className="font-semibold">Certificate ID: </span>
          {displayId}
        </p>

        <p className="mt-3 text-center text-xs font-semibold leading-snug text-emerald-800">
          Screening measurements only. Not a medical qualification. Does not permit diagnosis or treatment.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3 text-center">
        {SIGNATORIES.map((signatory) => (
          <div key={signatory.src} className="px-1">
            <img
              src={signatory.src}
              alt={signatory.alt}
              className="mx-auto h-11 object-contain mix-blend-multiply"
            />
            <div className="mx-auto mb-1 mt-1 w-[72%] border-b border-emerald-800" />
            <p className="text-[10px] font-semibold leading-tight text-emerald-900">{signatory.line}</p>
          </div>
        ))}
      </div>
    </article>
  );
}

export default function VolunteerCertificate() {
  const searchParams = useSearchParams();
  const [name, setName] = useState(() => (searchParams.get("name") || "").trim());
  const [date, setDate] = useState(() => toDateInputValue(searchParams.get("date") || ""));
  const [id, setId] = useState(() => (searchParams.get("id") || "").trim());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const printRoot = (
    <div id="volunteer-print-root">
      <style>{PRINT_CSS}</style>
      <CertificateSheet name={name} date={date} id={id} />
    </div>
  );

  return (
    <div className="min-h-screen bg-emerald-50 px-4 py-6 print:min-h-0 print:bg-white print:p-0">
      <style>{PRINT_CSS}</style>

      <div className="no-print mx-auto mb-4 max-w-3xl">
        <form
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          onSubmit={(event) => event.preventDefault()}
        >
          <label className="block text-sm font-semibold text-slate-800">
            Volunteer Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={fieldClass}
              autoComplete="name"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-800">
            Training Date
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="block text-sm font-semibold text-slate-800">
            Certificate ID
            <input
              value={id}
              onChange={(event) => setId(event.target.value)}
              className={fieldClass}
              spellCheck={false}
            />
          </label>
        </form>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-md bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900"
          >
            Print Certificate
          </button>
        </div>
      </div>

      <div id="volunteer-certificate-print-area" className="mx-auto w-full max-w-[277mm]">
        <CertificateSheet name={name} date={date} id={id} />
      </div>

      {mounted && createPortal(printRoot, document.body)}
    </div>
  );
}
