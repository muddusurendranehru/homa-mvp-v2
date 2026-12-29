"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import CertificateCard, { type CertificateDetails } from "@/components/CertificateCard";

const COURSE = "Certificate of Rapid Track Fellowship";

function createCertificateId(year: number): string {
  const serial = String(Math.floor(1000 + Math.random() * 9000));
  return `HOMA-ABG-3D-${year}-${serial}`;
}

const fieldClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-amber-400 focus:ring-2";

export default function CertificatesPage() {
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("");
  const [medicalCouncilReg, setMedicalCouncilReg] = useState("");
  const [certificateId, setCertificateId] = useState(() => createCertificateId(new Date().getFullYear()));
  const [awardDate, setAwardDate] = useState("");
  const [city, setCity] = useState("");
  const [coChairmanName, setCoChairmanName] = useState("Dr. P. Vamsee Krishna");
  const [registrarName, setRegistrarName] = useState("Dr. Basawaraj R. Puranik");
  const [coChairmanSignature, setCoChairmanSignature] = useState("");
  const [registrarSignature, setRegistrarSignature] = useState("");
  const [coChairmanFileKey, setCoChairmanFileKey] = useState(0);
  const [registrarFileKey, setRegistrarFileKey] = useState(0);
  const [preview, setPreview] = useState<CertificateDetails | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [verifyPath, setVerifyPath] = useState("");
  const [shouldPrint, setShouldPrint] = useState(false);

  const details = useMemo<CertificateDetails>(
    () => ({
      fullName: fullName.trim(),
      role: role.trim(),
      medicalCouncilReg: medicalCouncilReg.trim(),
      certificateId: certificateId.trim(),
      awardDate,
      city: city.trim(),
      coChairmanName,
      registrarName,
      coChairmanSignature,
      registrarSignature,
    }),
    [
      awardDate,
      certificateId,
      city,
      coChairmanName,
      coChairmanSignature,
      fullName,
      medicalCouncilReg,
      registrarName,
      registrarSignature,
      role,
    ],
  );

  function readSignatureFile(event: ChangeEvent<HTMLInputElement>, setSignature: (value: string) => void) {
    const file = event.target.files?.[0];
    if (!file) {
      setSignature("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSignature(typeof reader.result === "string" ? reader.result : "");
    };
    reader.readAsDataURL(file);
  }

  useEffect(() => {
    if (!shouldPrint || !preview) return;
    let inner = 0;
    const outer = window.requestAnimationFrame(() => {
      inner = window.requestAnimationFrame(() => {
        window.print();
        setShouldPrint(false);
      });
    });
    return () => {
      window.cancelAnimationFrame(outer);
      if (inner) window.cancelAnimationFrame(inner);
    };
  }, [preview, shouldPrint]);

  function requireName(): boolean {
    if (!details.fullName) {
      setError("Full name is required.");
      return false;
    }
    setError("");
    return true;
  }

  function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!requireName()) return;
    setPreview(details);
    setCopied(false);
  }

  function handlePrint() {
    if (!requireName()) return;
    setPreview(details);
    setShouldPrint(true);
  }

  async function handleCopyLink() {
    const params = new URLSearchParams({
      id: details.certificateId,
      name: details.fullName,
      course: COURSE,
      date: details.awardDate,
    });
    const path = `/certificates/verify?${params.toString()}`;
    const absolute = `${window.location.origin}${path}`;
    setVerifyPath(path);
    try {
      await navigator.clipboard.writeText(absolute);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="bg-slate-100 text-slate-900">
      <div className="no-print mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-wide text-amber-700">HOMA training records</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Rapid Track Fellowship certificate</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Fill the form on this device, preview the certificate, then print or save as PDF. Nothing is stored.
        </p>
        <p className="mt-3 flex flex-wrap gap-4 text-sm font-semibold">
          <Link href="/tools" className="text-blue-700 underline">
            Calculators
          </Link>
          <Link href="/fellowship" className="text-blue-700 underline">
            Fellowship
          </Link>
        </p>

        <form onSubmit={handleGenerate} className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <label className="block text-sm font-semibold text-slate-800">
            Full Name <span className="text-red-600">*</span>
            <input
              required
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className={fieldClass}
              autoComplete="name"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-800">
            Role/Qualification
            <input
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className={fieldClass}
              placeholder="MBBS, MD"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-800">
            Medical Council Reg. No. (optional)
            <input
              value={medicalCouncilReg}
              onChange={(event) => setMedicalCouncilReg(event.target.value)}
              className={fieldClass}
            />
          </label>

          <label className="block text-sm font-semibold text-slate-800">
            Certificate ID
            <input
              value={certificateId}
              onChange={(event) => setCertificateId(event.target.value)}
              className={fieldClass}
              spellCheck={false}
            />
          </label>
          <p className="-mt-2 text-xs text-slate-500">Auto HOMA-ABG-3D-YYYY-####. You can edit it before printing.</p>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-slate-800">
              Awarded on
              <input type="date" value={awardDate} onChange={(event) => setAwardDate(event.target.value)} className={fieldClass} />
            </label>
            <label className="block text-sm font-semibold text-slate-800">
              City/Institution (optional)
              <input value={city} onChange={(event) => setCity(event.target.value)} className={fieldClass} />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-slate-800">
                Academic Co-Chairman Name
                <input
                  value={coChairmanName}
                  onChange={(event) => setCoChairmanName(event.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="mt-3 block text-sm font-semibold text-slate-800">
                Academic Co-Chairman Signature (optional image)
                <input
                  key={coChairmanFileKey}
                  type="file"
                  accept="image/*"
                  className={`${fieldClass} text-xs`}
                  onChange={(event) => readSignatureFile(event, setCoChairmanSignature)}
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  setCoChairmanSignature("");
                  setCoChairmanFileKey((current) => current + 1);
                }}
                className="mt-2 rounded-lg border border-slate-300 px-2 py-1 text-xs font-semibold text-slate-700"
              >
                Clear
              </button>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-800">
                Academic Registrar Name
                <input
                  value={registrarName}
                  onChange={(event) => setRegistrarName(event.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="mt-3 block text-sm font-semibold text-slate-800">
                Academic Registrar Signature (optional image)
                <input
                  key={registrarFileKey}
                  type="file"
                  accept="image/*"
                  className={`${fieldClass} text-xs`}
                  onChange={(event) => readSignatureFile(event, setRegistrarSignature)}
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  setRegistrarSignature("");
                  setRegistrarFileKey((current) => current + 1);
                }}
                className="mt-2 rounded-lg border border-slate-300 px-2 py-1 text-xs font-semibold text-slate-700"
              >
                Clear
              </button>
            </div>
          </div>

          {error ? <p className="text-sm font-medium text-red-700">{error}</p> : null}

          <div className="flex flex-wrap gap-2 pt-1">
            <button type="submit" className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800">
              Generate Preview
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400"
            >
              Print / Save as PDF
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-900 hover:bg-slate-50"
            >
              Copy Verify Link
            </button>
          </div>

          {verifyPath ? (
            <p className="break-all text-xs text-slate-600">
              {copied ? "Verify link copied. " : "Clipboard was blocked. Copy this link: "}
              <span className="font-mono">{verifyPath}</span>
            </p>
          ) : null}
        </form>
      </div>

      {preview ? (
        <div className="px-3 pb-8">
          <CertificateCard details={preview} />
        </div>
      ) : null}
    </div>
  );
}
