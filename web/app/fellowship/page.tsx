import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "HOMA Fellowship (LADA, MODY & Metabolism) | HOMA Healthcare Center",
};

export default function FellowshipPage() {
  return (
    <main className="bg-white text-slate-900">
      <section className="bg-slate-900">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <h1 className="text-3xl font-bold tracking-tight text-amber-400 sm:text-4xl">
            HOMA Fellowship (LADA, MODY &amp; Metabolism)
          </h1>
          <p className="mt-4 text-lg text-white">
            Three ways to learn: 3 days, 21 days, or 12 months — for practising doctors
          </p>
          <p className="mt-2 text-sm text-slate-300">New cohort beginning soon</p>
          <Link
            href="/doctor-interest"
            className="mt-8 inline-flex rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white hover:bg-orange-600"
          >
            Register Interest
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h2 className="text-xl font-bold text-slate-900">Choose Your Format</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-600">3-Day Intensive</p>
            <h3 className="mt-2 text-lg font-bold text-slate-900">Atypical Diabetes Decoded</h3>
            <p className="mt-2 text-sm text-slate-700">Recognise LADA, MODY and other atypical diabetes in everyday practice.</p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-600">3 Weeks</p>
            <h3 className="mt-2 text-lg font-bold text-slate-900">HOMA 21-Day Metabolic Sprint</h3>
            <p className="mt-2 text-sm text-slate-700">Three weeks of guided learning on metabolic root causes, lab interpretation and target-range care.</p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-600">12 Months</p>
            <h3 className="mt-2 text-lg font-bold text-slate-900">HOMA Fellowship</h3>
            <p className="mt-2 text-sm text-slate-700">The full year of weekly learning with live Grand Rounds on de-identified patient cases.</p>
          </article>
        </div>
      </section>

      <section className="mx-auto max-w-3xl space-y-3 px-4 pb-10 sm:px-6">
        <details className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
          <summary className="cursor-pointer text-lg font-bold text-slate-900">How the Programme Works</summary>
          <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-slate-700">
            <li>One year of guided weekly learning</li>
            <li>Pre-recorded video lectures and reading material</li>
            <li>Live Zoom Grand Rounds on de-identified patient cases</li>
            <li>Monthly fee option</li>
          </ul>
        </details>

        <details className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
          <summary className="cursor-pointer text-lg font-bold text-slate-900">Why Choose HOMA</summary>
          <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-slate-700">
            <li>Structured learning rarely taught in medical colleges</li>
            <li>Flexible format for busy doctors</li>
            <li>Practical focus on using labs, diet plans and 90-day tracking in your own practice</li>
          </ul>
        </details>

        <details className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
          <summary className="cursor-pointer text-lg font-bold text-slate-900">What You Will Learn</summary>
          <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-slate-700">
            <li>Root-cause approach to metabolic disease</li>
            <li>LADA and MODY recognition</li>
            <li>Structured clinical reasoning for diabetes and metabolism</li>
          </ul>
        </details>

        <p className="pt-4 text-sm text-slate-700">
          On the form, choose &apos;Fellowship applicant&apos; for the 12-month Fellowship. For the 3-day or 21-day programme, choose &apos;Training enrolment&apos; and write the programme name in the note box.
        </p>
        <Link
          href="/doctor-interest"
          className="inline-flex rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white hover:bg-orange-600"
        >
          Register Interest
        </Link>
        <p className="pt-6 text-xs text-slate-500">
          This is a professional learning programme, not a degree or statutory qualification. Dr. Muddu Surendra Nehru MD, HOMA Healthcare Center.
        </p>
      </section>
    </main>
  );
}
