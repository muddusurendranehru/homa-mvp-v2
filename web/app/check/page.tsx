import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Free Health Check — HOMA Healthcare Center",
  description: "Free 2–3 minute health check from Dr. Muddu Surendra Nehru, MD.",
};

export default function CheckPage() {
  return (
    <main className="bg-slate-50 px-4 py-6 overflow-x-hidden">
      <div className="mx-auto w-full max-w-[480px]">
        <p className="mb-4">
          <Link href="/" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-teal-700">
            ← Back to main site
          </Link>
        </p>

        <Image
          src="/images/check-mother-daughter.webp"
          alt="Daughter showing her mother a free health check on the phone"
          width={800}
          height={680}
          priority
          className="h-auto w-full rounded-2xl object-cover object-top"
        />

        <h1 className="mt-5 text-2xl font-extrabold leading-tight text-slate-900 break-words">
          అమ్మా, నేను పంపాను — ఫ్రీ హెల్త్ చెక్ చేసుకో.
        </h1>
        <p className="mt-3 text-base font-semibold leading-snug text-slate-800 break-words">
          Beti ne bheja hai? 2–3 minute mein free check karo.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 break-words">
          Sugar • BP • Belly fat • Heart risk — tape and phone only, blood tests optional. No signup.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-slate-500 break-words">
          Free health check from Dr. Muddu Surendra Nehru, MD (30+ years).
        </p>

        <Link
          href="/tools/body-check"
          className="mt-5 flex min-h-[56px] w-full items-center justify-center rounded-xl bg-teal-600 px-4 text-center text-base font-bold text-white"
        >
          Start Free Health Check →
        </Link>

        <a
          href="https://wa.me/919963721999?text=I%20want%20a%20free%20health%20check%20guidance"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex min-h-[48px] w-full items-center justify-center rounded-xl border-2 border-green-600 px-4 text-center text-sm font-bold text-green-700"
        >
          WhatsApp Doctor Team: <span className="whitespace-nowrap">099637 21999</span>
        </a>

        <p className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-center text-sm">
          <Link href="/normal-values" className="inline-flex min-h-[44px] items-center font-semibold text-teal-700 underline">
            Indian Cutoff Values
          </Link>
          <span className="text-slate-400" aria-hidden="true">
            •
          </span>
          <Link href="/tracker" className="inline-flex min-h-[44px] items-center font-semibold text-teal-700 underline">
            Free 90-Day Tracker
          </Link>
          <span className="text-slate-400" aria-hidden="true">
            •
          </span>
          <Link href="/tools" className="inline-flex min-h-[44px] items-center font-semibold text-teal-700 underline">
            All Free Calculators
          </Link>
        </p>

        <div className="mt-5 space-y-1 text-center text-xs leading-relaxed text-slate-600">
          <p>Dr. Muddu Surendra Nehru, MD • 30+ years</p>
          <p>NHA Approved • HFR ID IN3610012996</p>
          <p>Body Check results stay on your phone. Nothing is saved on our servers.</p>
        </div>

        <p className="mt-4 text-center text-xs leading-relaxed text-gray-500">
          Screening education only. Not a diagnosis or prescription. A qualified doctor must interpret results.
        </p>
      </div>
    </main>
  );
}
