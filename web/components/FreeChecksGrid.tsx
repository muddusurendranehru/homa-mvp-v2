import Link from "next/link";

const CHECKS = [
  { title: "Check Your Belly Fat", desc: "Waist-to-height ratio from a tape measure. A simple belly-fat screen for the heart.", href: "/tools/whtr-calculator", btn: "Calculate Now →", icon: "M3 12h4l3-8 4 16 3-8h4" },
  { title: "Check Your Sugar Risk (HOMA-IR)", desc: "Insulin resistance from fasting blood sugar and fasting insulin.", href: "/tools/homa-ir-calculator", btn: "Calculate Now →", icon: "M12 14l3-3M4 18a8 8 0 1116 0" },
  { title: "Understand Your Blood Pressure", desc: "Read how blood pressure relates to heart, kidney and metabolic risk. This is a guide, not a calculator.", href: "/conditions/hypertension", btn: "Read About BP →", icon: "M12 21s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.5-7 10-7 10z" },
  { title: "Check Your Sugar & Fat Risk (TyG)", desc: "From fasting triglycerides and fasting glucose. Widely used in Asian research as a simple, low-cost insulin-resistance marker. HOMA research cut-off: 8.82.", href: "/tools/tyg-index-calculator", btn: "Check TyG →", icon: "M22 12h-4l-3 9L9 3l-3 9H2" },
];

export default function FreeChecksGrid() {
  return (
    <section className="bg-slate-50 py-16 md:py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto text-center">
        <p className="text-sm font-bold uppercase tracking-wider text-teal-600 mb-3">FREE ONLINE CHECKS • ABOUT 30 SECONDS EACH</p>
        <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">Silent Heart & Sugar Risk Multiplies</h2>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto mb-6">In India, many first heart attacks happen without warning. Check your hidden risk in 30 seconds — 100% free. No sign-up required.</p>
        <img src="/images/risk-factors-multiply.webp" alt="Risk factors multiply, not add: hypertension, diabetes and combined risk factors raise heart risk" width="1600" height="900" loading="lazy" className="mx-auto mb-3 w-full max-w-full h-auto rounded-2xl border border-gray-200" />
        <p className="text-xs text-gray-500 mb-10">Screening education only. Not a diagnosis or prescription.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          {CHECKS.map((c) => (
            <div key={c.href} className="relative bg-white rounded-2xl border border-gray-200 p-6 flex flex-col hover:shadow-xl transition-shadow duration-300">
              <span className="absolute top-4 right-4 bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded-full">FREE</span>
              <div className="h-16 w-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="text-blue-600"><path d={c.icon} /></svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">{c.title}</h3>
              <p className="text-gray-600 flex-1">{c.desc}</p>
              <a href={c.href} className="block bg-teal-600 text-white font-semibold py-3 rounded-lg mt-6 hover:bg-teal-700 text-center">{c.btn}</a>
            </div>
          ))}
        </div>
        <div className="mt-8 bg-emerald-50 rounded-2xl border border-emerald-200 p-6 md:p-8 text-center max-w-full">
          <p className="text-sm font-bold uppercase tracking-wider text-teal-600 mb-2 break-words">INDIAN CUTOFFS • DOCTOR-LED</p>
          <h3 className="text-2xl font-extrabold text-slate-900 mb-3 break-words">Are you using the wrong BMI & waist chart?</h3>
          <p className="text-gray-600 mb-6 break-words max-w-3xl mx-auto">Most charts use Western cutoffs. See the Indian BMI, waist and clinic cutoff values used at HOMA. Tap any slide to open it large.</p>
          <Link href="/normal-values" className="inline-flex items-center justify-center min-h-[44px] max-w-full bg-teal-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-teal-700 text-center break-words">See Indian Cutoff Values →</Link>
        </div>
        <div className="mt-8 bg-white rounded-2xl border border-gray-200 p-6 md:p-8 text-left max-w-full">
          <p className="text-sm font-bold uppercase tracking-wider text-teal-600 mb-2 break-words">HOMA BODY CHECK • FREE SCREENING</p>
          <h3 className="text-2xl font-extrabold text-slate-900 mb-3 break-words">Get Your Personal Screening Summary (Free)</h3>
          <p className="text-gray-600 mb-6 break-words">Fill only what you have — age, height, weight, waist tape, BIA or DEXA values, strength check, and blood tests. Free. Nothing is saved. Takes a few minutes and gives a screening summary you can print or share for your doctor visit.</p>
          <Link href="/tools/body-check" className="inline-block max-w-full bg-teal-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-teal-700 text-center break-words">Open Free Body Check →</Link>
          <p className="text-xs text-gray-500 mt-4 break-words">Private by default. Works on a waiting-room tablet or mobile. Nothing is stored on our servers. You print or share your own report.</p>
          <p className="text-xs text-gray-500 mt-2 break-words">Screening education only. Not a diagnosis or prescription. A qualified doctor must interpret results.</p>
        </div>
        <p className="text-xs sm:text-sm font-semibold text-slate-700 text-center mt-8 px-2 max-w-full break-words whitespace-normal">NHA Approved • HFR ID IN3610012996</p>
      </div>
    </section>
  );
}
