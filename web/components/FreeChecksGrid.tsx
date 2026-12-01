const CHECKS = [
  { title: "HOMA-IR Calculator", desc: "Check your insulin resistance.", href: "/tools/homa-ir-calculator", icon: "M12 14l3-3M4 18a8 8 0 1116 0" },
  { title: "TyG Index", desc: "Check your diabetes risk from a routine lipid and sugar test.", href: "/tools/tyg-index-calculator", icon: "M12 21s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.5-7 10-7 10z" },
  { title: "Waist-to-Height Ratio", desc: "Check your belly-fat risk for the heart.", href: "/tools/whtr-calculator", icon: "M3 12h4l3-8 4 16 3-8h4" },
];

export default function FreeChecksGrid() {
  return (
    <section className="bg-slate-50 py-16 md:py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto text-center">
        <p className="text-sm font-bold uppercase tracking-wider text-teal-600 mb-3">Free online checks • About 30 seconds each</p>
        <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">Check Your Metabolic Risk in 30 Seconds (Free)</h2>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto mb-12">Skip the hospital wait. Get your doctor-designed metabolic score in just 30 seconds. 100% free. No sign-up required to see your results.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          {CHECKS.map((c) => (
            <div key={c.href} className="relative bg-white rounded-2xl border border-gray-200 p-6 flex flex-col hover:shadow-xl transition-shadow duration-300">
              <span className="absolute top-4 right-4 bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded-full">FREE</span>
              <div className="h-16 w-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="text-blue-600"><path d={c.icon} /></svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">{c.title}</h3>
              <p className="text-gray-600 flex-1">{c.desc}</p>
              <a href={c.href} className="block bg-teal-600 text-white font-semibold py-3 rounded-lg mt-6 hover:bg-teal-700 text-center">Calculate Now →</a>
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-500 text-center mt-8">🔒 Your data is private. Designed by a doctor.</p>
      </div>
    </section>
  );
}