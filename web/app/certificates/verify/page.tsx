"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const CERTIFICATE_ID_PATTERN = /^HOMA-(ABG-3D|LADA)-\d{4}-\d{4}$/;

function Field({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <p className="text-sm text-slate-800">
      <span className="font-semibold">{label}: </span>
      {value}
    </p>
  );
}

function CertificateVerifyResult() {
  const searchParams = useSearchParams();
  const id = (searchParams.get("id") || "").trim();
  const name = (searchParams.get("name") || "").trim();
  const course = (searchParams.get("course") || "").trim();
  const date = (searchParams.get("date") || "").trim();
  const formatRecognized = CERTIFICATE_ID_PATTERN.test(id);

  return (
    <div className="mx-auto max-w-xl px-4 py-10 text-slate-900">
      <p className="text-xs font-bold uppercase tracking-wide text-amber-700">Client-side format check</p>
      <h1 className="mt-1 text-2xl font-bold">Certificate verification</h1>
      <p className="mt-2 text-sm text-slate-600">
        This page only checks the Certificate ID pattern in the link. It does not look up a record.
      </p>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {formatRecognized ? (
          <div className="space-y-3">
            <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-950">
              Certificate format recognized (client-side only)
            </p>
            <Field label="Certificate ID" value={id} />
            <Field label="Name" value={name} />
            <Field label="Course" value={course} />
            <Field label="Date" value={date} />
            <p className="text-sm font-medium text-slate-800">
              Official confirmation via HOMA WhatsApp 99637 21999 with Certificate ID.
            </p>
          </div>
        ) : (
          <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
            Invalid certificate ID. The format is not recognized.
          </p>
        )}
      </div>

      <p className="mt-6 flex flex-wrap gap-4 text-sm font-semibold">
        <Link href="/certificates" className="text-blue-700 underline">
          Certificate generator
        </Link>
        <Link href="/tools" className="text-blue-700 underline">
          Calculators
        </Link>
        <Link href="/fellowship" className="text-blue-700 underline">
          Fellowship
        </Link>
      </p>
    </div>
  );
}

export default function CertificateVerifyPage() {
  return (
    <Suspense fallback={<p className="px-4 py-10 text-sm text-slate-600">Loading certificate check…</p>}>
      <CertificateVerifyResult />
    </Suspense>
  );
}
