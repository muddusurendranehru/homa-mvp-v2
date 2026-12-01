export default function ValueProposition() {
  return (
    <section className="bg-slate-50 py-16 md:py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="relative bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-500 via-emerald-500 to-teal-600" />
          <div className="px-6 py-12 sm:px-10 md:px-14 md:py-16 text-center">
            <p className="inline-block text-xs sm:text-sm font-bold tracking-widest text-teal-600 uppercase mb-4">
              The HOMA Difference
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight mb-6">
              Why is HOMA different?
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto mb-8">
              <span className="font-semibold text-slate-800">₹3 Crores and 8 years of clinical research</span> built a precision sub-typing system that finds which of <span className="font-semibold text-slate-800">32 metabolic subtypes</span> you have, using Indian cutoffs. 
              <br className="hidden sm:block" />
              Developed by <span className="font-semibold text-slate-800">Dr. Muddu Surendra Nehru, MD</span>, Professor of Medicine with <span className="font-semibold text-slate-800">32+ years of experience</span>.
            </p>
            <div className="inline-flex items-center">
              <span className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-teal-50 border border-teal-200 text-teal-700 font-bold text-sm sm:text-base">
                <svg className="w-5 h-5 text-teal-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
                Free tools to start
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}