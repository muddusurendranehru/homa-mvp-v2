import { Metadata } from 'next';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { buildEmergencySupportWhatsAppUrl } from '@/lib/homa-contact';

export const metadata: Metadata = {
  title: 'Emergency First Aid | HOMA Healthcare Center',
  description:
    'India emergency numbers and first-aid education for hypoglycemia and diabetic ketoacidosis (DKA). Not a substitute for emergency medical care.',
};

const cardClass =
  'rounded-2xl border border-slate-200 bg-white p-6 shadow-md';

const NEARBY_HOSPITALS = [
  {
    name: 'Premier Hospital — Mehdipatnam (Nala Nagar)',
    address: 'Khader Bagh Road, Mehdipatnam, Hyderabad',
    phone: '7330831414',
    map: 'https://www.google.com/maps?q=17.391625,78.426977',
  },
  {
    name: 'Premier Super Specialty Hospital, Kokapet',
    address: 'Mungi Chandra Reddy Circle, Golden Mile Rd, Kokapet, Hyderabad, Telangana',
    phone: '9154765628',
    map: 'https://www.google.com/maps/search/Premier+Super+Specialty+Hospital+Golden+Mile+Rd+Kokapet+Hyderabad',
  },
];

export default function EmergencyPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Emergency First Aid</h1>
          <p className="mt-2 text-sm text-slate-600">
            Quick reference for people living with diabetes. In any life-threatening situation, call emergency
            services immediately.
          </p>
        </div>

        <section
          className="rounded-2xl border-2 border-red-700 bg-red-600 p-6 text-white shadow-lg"
          aria-labelledby="emergency-numbers"
        >
          <h2 id="emergency-numbers" className="flex items-center gap-2 text-xl font-bold">
            <span className="inline-block h-3 w-3 animate-pulse rounded-full bg-white" aria-hidden />
            India emergency numbers
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <a
              href="tel:112"
              className="block rounded-xl border border-white/40 bg-white/15 px-5 py-4 text-center transition-colors hover:bg-white/25"
            >
              <span className="text-3xl font-black tracking-tight">112</span>
              <span className="mt-1 block text-sm font-medium text-red-50">All emergencies</span>
            </a>
            <a
              href="tel:108"
              className="block rounded-xl border border-white/40 bg-white/15 px-5 py-4 text-center transition-colors hover:bg-white/25"
            >
              <span className="text-3xl font-black tracking-tight">108</span>
              <span className="mt-1 block text-sm font-medium text-red-50">Ambulance</span>
            </a>
          </div>
          <p className="mt-4 text-center text-xs font-medium text-red-50">
            Life-threatening emergency? Call{' '}
            <a href="tel:112" className="font-bold underline text-white">112</a> or{' '}
            <a href="tel:108" className="font-bold underline text-white">108</a> first — do not use WhatsApp
            instead of ambulance services.
          </p>
          <a
            href={buildEmergencySupportWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-white/50 bg-green-600 px-5 py-3.5 text-base font-bold text-white shadow-md transition-colors hover:bg-green-700"
          >
            WhatsApp HOMA staff (diabetes emergency guidance)
          </a>
          <p className="mt-2 text-center text-xs text-red-100">
            Support messaging only — not a replacement for{' '}
            <a href="tel:112" className="underline">112</a> / <a href="tel:108" className="underline">108</a>.
          </p>
          <p className="mt-4 text-sm text-red-100">
            HOMA clinic line (non-emergency):{' '}
            <a href="tel:+919963721999" className="font-semibold text-white underline">
              09963721999
            </a>
          </p>
        </section>

        <article className={cardClass}>
          <h2 className="text-lg font-bold text-amber-700">Hypoglycemia (low blood sugar)</h2>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Watch for</p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-700">
            <li>Shaking, sweating, or sudden hunger</li>
            <li>Dizziness, confusion, or irritability</li>
            <li>Weakness or difficulty concentrating</li>
          </ul>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">First aid (15–15 rule)</p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-700">
            <li>Give about 15 grams of fast-acting sugar (e.g. glucose tablets, juice, or regular soda — not diet).</li>
            <li>Wait 15 minutes, then recheck blood sugar if you have a meter.</li>
            <li>Repeat once if still low; eat a small snack once stable.</li>
            <li>
              If the person is unconscious, cannot swallow, or does not improve — call{' '}
              <a href="tel:112" className="font-semibold text-red-700 underline">112</a> or{' '}
              <a href="tel:108" className="font-semibold text-red-700 underline">108</a> immediately.
            </li>
          </ul>
        </article>

        <article className={cardClass}>
          <h2 className="text-lg font-bold text-red-700">DKA (diabetic ketoacidosis)</h2>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Watch for</p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-700">
            <li>Fruity-smelling breath, nausea, or vomiting</li>
            <li>Extreme thirst and frequent urination</li>
            <li>Abdominal pain, rapid breathing, or confusion</li>
          </ul>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Action</p>
          <p className="mt-2 text-sm text-slate-700">
            DKA is a medical emergency. Do not wait — go to the nearest emergency room or call{' '}
            <a href="tel:108" className="font-semibold text-red-700 underline">108</a> /{' '}
            <a href="tel:112" className="font-semibold text-red-700 underline">112</a> right away. Do not rely on
            home remedies alone.
          </p>
        </article>

        <section className={cardClass} aria-labelledby="nearby-hospitals">
          <h2 id="nearby-hospitals" className="text-lg font-bold text-slate-900">Nearby Hospitals — Hyderabad</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {NEARBY_HOSPITALS.map((hospital) => (
              <article key={hospital.phone} className="rounded-xl border border-slate-200 p-4">
                <h3 className="text-base font-bold text-slate-900">{hospital.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{hospital.address}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={`tel:+91${hospital.phone}`}
                    className="inline-flex items-center rounded-xl bg-slate-900 px-3 py-2 text-sm font-bold text-white"
                  >
                    Call
                  </a>
                  <a
                    href={hospital.map}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-xl bg-[#0E7C7B] px-3 py-2 text-sm font-bold text-white"
                  >
                    Google Map
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <p className="border-t border-slate-300 pt-4 text-xs leading-relaxed text-slate-500">
          <strong>Disclaimer:</strong> This page is first-aid education only. It does not diagnose conditions, replace
          your doctor’s plan, or constitute emergency medical care. Always seek professional help for urgent symptoms.
        </p>

        <p className="text-sm">
          <Link href="/tools" className="font-medium text-[#0D9488] hover:underline">
            ← Free metabolic tools
          </Link>
        </p>
      </div>
    </AppShell>
  );
}
