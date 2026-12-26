"use client";

import { useState } from "react";

export type CertificateDetails = {
  fullName: string;
  role: string;
  medicalCouncilReg: string;
  certificateId: string;
  awardDate: string;
  city: string;
  coChairmanName: string;
  registrarName: string;
  coChairmanSignature: string;
  registrarSignature: string;
};

const PRINT_CSS = `
@media print {
  @page { size: A4 landscape; margin: 4mm; }
  html, body { width: 100%; height: auto; margin: 0 !important; padding: 0 !important; background: #fff !important; }
  body * { visibility: hidden; }
  #certificate-print-area, #certificate-print-area * { visibility: visible; }
  #certificate-print-area {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    max-height: 200mm;
    overflow: hidden;
    box-sizing: border-box;
    page-break-inside: avoid;
    break-inside: avoid;
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }
  header, nav, footer, form, button, .no-print { display: none !important; }
  main { min-height: 0 !important; height: auto !important; padding: 0 !important; }
  .certificate-frame {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 186mm;
    box-sizing: border-box;
  }
}
#certificate-print-area, #certificate-print-area * {
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
`;

const CO_CHAIRMAN_TITLE = "Academic Co-Chairman, Asian Institute of Insulin & Metabolic Sciences";
const REGISTRAR_TITLE = "Academic Registrar (Training Programs), Asian Institute of Insulin & Metabolic Sciences";
const MUDDU_LINE =
  "Dr. Muddu Surendra Nehru, MD — Founder, HOMA Healthcare Center & President, Asian Institute of Insulin & Metabolic Sciences (Professor of Medicine, Metabolic Medicine Specialist; TGMC Reg. AMC18142)";

function signatoryLine(name: string, title: string): string {
  const trimmed = name.trim();
  return trimmed ? `${trimmed} — ${title}` : title;
}

function toTitleCase(value: string): string {
  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) =>
      word
        .split("-")
        .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : part))
        .join("-"),
    )
    .join(" ");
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

function LockedImage({
  src,
  alt,
  quietZone,
  fallback,
}: {
  src: string;
  alt: string;
  quietZone?: boolean;
  fallback: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={quietZone ? "inline-flex bg-white p-[1.5mm]" : "inline-flex bg-white"}>
      {failed ? (
        <div
          role="img"
          aria-label={alt}
          className="flex h-[20mm] w-[20mm] items-center justify-center border border-dashed border-[#0c2340]/35 bg-white px-1 text-center text-[9px] font-semibold leading-tight text-[#0c2340]"
        >
          {fallback}
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          width={76}
          height={76}
          className="h-[20mm] w-[20mm] object-contain"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

function SignatureImage({ sources, alt }: { sources: string[]; alt: string }) {
  const [index, setIndex] = useState(0);
  const src = sources[index];

  if (!src) {
    return <div className="mx-auto h-11 w-full" aria-hidden="true" />;
  }

  return (
    <img
      src={src}
      alt={alt}
      className="mx-auto h-11 max-w-full object-contain mix-blend-multiply"
      onError={() => setIndex((current) => current + 1)}
    />
  );
}

export default function CertificateCard({ details }: { details: CertificateDetails }) {
  const fullName = toTitleCase(details.fullName);
  const role = details.role.trim();
  const city = toTitleCase(details.city);
  const awarded = details.awardDate.trim() ? formatLongDate(details.awardDate.trim()) : "";
  const columns = [
    {
      key: "co-chairman",
      sources: [details.coChairmanSignature, "/images/signatures/sign-vamsee.png"].filter(Boolean),
      alt: "Academic Co-Chairman signature",
      line: signatoryLine(details.coChairmanName, CO_CHAIRMAN_TITLE),
    },
    {
      key: "registrar",
      sources: [details.registrarSignature, "/images/signatures/sign-basavaraj.png"].filter(Boolean),
      alt: "Academic Registrar signature",
      line: signatoryLine(details.registrarName, REGISTRAR_TITLE),
    },
    {
      key: "muddu",
      sources: ["/images/signatures/sign-muddu.png"],
      alt: "Signature of Dr. Muddu Surendra Nehru, MD",
      line: MUDDU_LINE,
    },
  ];

  return (
    <div id="certificate-print-area" className="mx-auto w-full max-w-[277mm]">
      <style>{PRINT_CSS}</style>
      <article className="bg-[#fffdf8] text-[#0c2340] shadow-xl">
        <div className="border-[1.6mm] border-[#0c2340] p-[1mm]">
          <div className="certificate-frame border-[0.35mm] border-[#b8952c] px-[5mm] py-[3mm]">
            <div>
            <div className="grid grid-cols-[22mm_1fr_auto] items-center gap-2">
              <LockedImage src="/images/homa-logo.png" alt="HOMA Healthcare Center emblem" fallback="HOMA" />
              <div className="text-center">
                <p className="text-[14px] font-bold leading-tight tracking-wide text-[#0c2340]">
                  Asian Institute of Insulin &amp; Metabolic Sciences
                </p>
                <p className="mt-0.5 text-[10px] leading-snug text-[#3d4f66]">
                  A Unit of HOMA Clinics Private Limited — DPIIT Recognised (DIPP275722)
                </p>
                <p className="text-[11px] font-semibold leading-tight text-[#0c2340]">HOMA Healthcare Center, Hyderabad</p>
              </div>
              <p className="max-w-[34mm] border border-[#b8952c] bg-[#0c2340] px-2 py-1 text-center text-[9px] font-bold leading-tight tracking-wide text-[#f6e7c1]">
                3 DAYS | 4 MODULES | 12 HOURS
              </p>
            </div>

            <div className="mt-1.5 border-y border-[#b8952c]/80 py-1 text-center">
              <h1 className="font-serif text-[22px] font-semibold leading-tight text-[#0c2340]">
                Certificate of Rapid Track Fellowship
              </h1>
              <p className="text-[11px] leading-snug text-[#3d4f66]">
                3-Day Intensive: ABG Analysis Made Easy, Metabolic Medicine &amp; Advanced Diabetes Care
              </p>
            </div>

            <p className="mx-auto mt-2 max-w-[240mm] text-center text-[12.5px] leading-snug text-[#1c3148]">
              This is to certify that{" "}
              <span className="font-serif text-[20px] font-semibold text-[#0c2340]">{fullName || "—"}</span>
              {role ? `, ${role}, ` : " "}
              has successfully completed the 3-Day Rapid Track Fellowship intensive in ABG Analysis Made Easy, Metabolic
              Medicine &amp; Advanced Diabetes Care conducted by the Asian Institute of Insulin &amp; Metabolic Sciences.
            </p>

            {details.medicalCouncilReg ? (
              <p className="mt-1 text-center text-[11px] text-[#3d4f66]">
                Medical Council Reg. No. {details.medicalCouncilReg}
              </p>
            ) : null}

            <p className="mt-1 text-center text-[12px]">
              <span className="font-semibold">Certificate ID: </span>
              {details.certificateId || "—"}
            </p>
            {city ? (
              <p className="text-center text-[12px]">
                <span className="font-semibold">City / Institution: </span>
                {city}
              </p>
            ) : null}
            <p className="text-center text-[12px] font-semibold">Awarded on {awarded || "____________"}</p>
            </div>

            <div>
              <div className="grid grid-cols-3 gap-2 text-center">
                {columns.map((signatory) => (
                  <div key={signatory.key} className="px-1">
                    <SignatureImage
                      key={signatory.sources[0] || signatory.key}
                      sources={signatory.sources}
                      alt={signatory.alt}
                    />
                    <div className="mx-auto mb-1 mt-0.5 w-[72%] border-b border-[#0c2340]/70" />
                    <p className="text-[8.5px] font-semibold leading-tight text-[#0c2340]">{signatory.line}</p>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-end gap-3">
              <div className="w-[42mm] shrink-0">
                <LockedImage
                  src="/images/qr/whatsapp-qr.png"
                  alt="WhatsApp QR code for the HOMA team"
                  quietZone
                  fallback="QR"
                />
                <p className="mt-0.5 text-[8px] leading-tight text-[#0c2340]">
                  Questions? Scan to WhatsApp HOMA team: 99637 21999
                </p>
              </div>
              <div className="min-w-0 flex-1 pb-0.5">
                <p className="text-[8.5px] leading-snug text-[#3d4f66]">
                  Course Director: Dr. Muddu Surendra Nehru, MD | TGMC Reg. AMC18142 | Clinic Licence 414/DM&amp;HO/RR/2008
                  | DPIIT DIPP275722 (HOMA Clinics Private Limited)
                </p>
                <p className="mt-0.5 text-[8px] leading-snug text-[#5c6b7c]">
                  Educational training certificate only. Not a statutory medical degree (DM/DNB/IDCCM) or TGMC/APMC CPD
                  accreditation unless separately endorsed.
                </p>
              </div>
            </div>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
