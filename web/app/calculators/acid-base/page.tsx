import type { Metadata } from 'next';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import AcidBaseCalculator from '@/components/AcidBaseCalculator';
import CalculatorCTA from '@/components/CalculatorCTA';

export const metadata: Metadata = {
  title: "Acid-Base Calculator: ABG, Winter's, Anion Gap, Delta Ratio | HOMA Healthcare Center",
  description:
    "4-step acid-base calculator for clinicians: bicarbonate from pH and PaCO2, Winter's formula, anion gap with albumin correction, and delta ratio (HAGMA / NAGMA / mixed). No patient data stored.",
};

export default function AcidBasePage() {
  return (
    <AppShell>
      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6">
        <header>
          <Link href="/" className="text-sm font-medium text-teal-700 underline">
            Home
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Acid-Base Calculator</h1>
          <p className="mt-1 text-sm text-slate-600">
            ABG, Winter&apos;s formula, anion gap and delta ratio. For clinicians. No patient data stored.
          </p>
        </header>

        <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          If insulin, IV fluids, bicarbonate or other drugs were already given, this analysis may not be correct.
        </div>

        <AcidBaseCalculator />
        <CalculatorCTA />

        <p className="text-xs text-slate-500">
          For healthcare professionals. Educational tool only, not medical advice. HOMA Healthcare Center, Dr. Muddu
          Surendra Nehru MD.
        </p>
      </div>
    </AppShell>
  );
}
