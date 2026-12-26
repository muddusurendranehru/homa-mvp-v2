'use client';

import Link from 'next/link';

const DAYS = Array.from({ length: 30 }, (_, i) => i + 1);

const HABITS = [
  'Medicines taken as prescribed',
  'Followed my prescribed diet',
  'Walk or exercise as advised',
  'Slept 7-8 hours',
  '5-10 minutes calm breathing',
] as const;

const CONDITIONS = ['Diabetes', 'BP', 'Thyroid', 'Fatty Liver', 'Kidney', 'Heart'] as const;
const ORGANS = ['Liver', 'Kidney', 'Heart', 'Brain'] as const;

const PRINT_CSS = `
@media print {
  @page { size: A4 landscape; margin: 6mm; }
  html, body {
    width: 100% !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    background: #fff !important;
    overflow: visible !important;
  }
  body * { visibility: hidden !important; }
  #homa-daily-chart, #homa-daily-chart * { visibility: visible !important; }
  header, nav, aside, footer, button, a, .no-print, .no-print *, .bc-mobile-wrap {
    display: none !important;
    visibility: hidden !important;
  }
  main {
    min-height: 0 !important;
    height: auto !important;
    padding: 0 !important;
    margin: 0 !important;
    overflow: visible !important;
  }
  #homa-daily-chart {
    position: absolute;
    left: 0;
    top: 0;
    width: 285mm;
    max-width: 285mm;
    height: auto;
    max-height: 198mm;
    margin: 0 !important;
    padding: 2mm 2.5mm !important;
    box-sizing: border-box;
    overflow: visible !important;
    background: #fff !important;
    color: #0f172a !important;
    box-shadow: none !important;
    border: none !important;
    page-break-inside: avoid;
    break-inside: avoid;
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }
  #homa-daily-chart, #homa-daily-chart * {
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
    overflow: visible !important;
  }
  #homa-daily-chart .hdc-title { font-size: 13pt !important; line-height: 1.15 !important; }
  #homa-daily-chart .hdc-sub { font-size: 9pt !important; margin-top: 0.5mm !important; }
  #homa-daily-chart .hdc-meta { margin-top: 1.2mm !important; font-size: 8.5pt !important; }
  #homa-daily-chart .hdc-conditions { margin-top: 1mm !important; font-size: 8pt !important; line-height: 1.2 !important; }
  #homa-daily-chart .hdc-organs { margin-top: 0.6mm !important; font-size: 8pt !important; line-height: 1.2 !important; }
  #homa-daily-chart .hdc-table-wrap { overflow: visible !important; }
  #homa-daily-chart table { margin-top: 1.2mm !important; min-width: 0 !important; width: 100% !important; }
  #homa-daily-chart th, #homa-daily-chart td {
    padding: 0.35mm 0.2mm !important;
    font-size: 6.5pt !important;
    line-height: 1.15 !important;
  }
  #homa-daily-chart .hdc-habit { font-size: 7pt !important; padding-left: 1mm !important; }
  #homa-daily-chart .hdc-row td { height: 7.8mm !important; }
  #homa-daily-chart .hdc-score td { height: 6.6mm !important; font-size: 6pt !important; }
  #homa-daily-chart .hdc-bottom { margin-top: 1.6mm !important; font-size: 8.5pt !important; }
  #homa-daily-chart .hdc-foot { margin-top: 1.2mm !important; font-size: 7.5pt !important; }
  #homa-daily-chart .hdc-qr {
    width: 18mm !important;
    height: 18mm !important;
    padding: 1.2mm !important;
  }
  #homa-daily-chart .hdc-qr img {
    width: 100% !important;
    height: 100% !important;
  }
}
`;

export default function HomaDailyChart() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: PRINT_CSS }} />

      <div className="no-print mb-4">
        <button
          type="button"
          onClick={() => window.print()}
          className="w-full rounded-xl bg-green-600 px-6 py-4 text-lg font-extrabold text-white shadow-md hover:bg-green-700 sm:w-auto sm:min-w-[220px]"
        >
          Print Chart
        </button>
        <div className="mt-2">
          <Link
            href="/tracker"
            className="text-sm font-semibold text-teal-700 underline decoration-teal-600/40 underline-offset-2 hover:text-teal-900"
          >
            Back to tracker
          </Link>
        </div>
      </div>

      <article
        id="homa-daily-chart"
        className="rounded-xl border border-slate-300 bg-white p-3 text-slate-900 shadow-sm sm:p-4"
      >
        <div className="border-b border-teal-700 pb-2">
          <h1 className="hdc-title text-center text-lg font-extrabold tracking-tight text-teal-900 sm:text-xl">
            HOMA Healthcare Center — 30-Day Habit Chart
          </h1>
          <p className="hdc-sub mt-0.5 text-center text-sm font-semibold text-slate-700">
            Dr. Muddu Surendra Nehru, MD
          </p>
        </div>

        <div className="hdc-meta mt-3 grid gap-2 text-sm sm:grid-cols-3">
          <p>
            <span className="font-semibold">Name:</span>{' '}
            <span className="inline-block min-w-[9rem] border-b border-slate-500">&nbsp;</span>
          </p>
          <p>
            <span className="font-semibold">Start date:</span>{' '}
            <span className="inline-block min-w-[7rem] border-b border-slate-500">&nbsp;</span>
          </p>
          <p>
            <span className="font-semibold">Medicines:</span>{' '}
            <span className="inline-block min-w-[9rem] border-b border-slate-500">&nbsp;</span>
          </p>
        </div>

        <p className="hdc-conditions mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium">
          <span className="font-semibold">My conditions:</span>
          {CONDITIONS.map((item) => (
            <span key={item}>[ ] {item}</span>
          ))}
        </p>
        <p className="hdc-organs mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium">
          <span className="font-semibold">Organs we protect:</span>
          {ORGANS.map((item) => (
            <span key={item}>[ ] {item}</span>
          ))}
        </p>

        <div className="hdc-table-wrap mt-3 overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse border border-slate-400 text-center">
            <thead>
              <tr>
                <th className="hdc-habit w-[11.5rem] border border-slate-400 bg-teal-50 px-1 py-1 text-left text-[11px] font-bold text-teal-950">
                  Daily habit
                </th>
                {DAYS.map((day) => (
                  <th
                    key={day}
                    className="border border-slate-400 bg-teal-50 px-0.5 py-1 text-[10px] font-bold text-teal-950"
                    title={`Day ${day}`}
                  >
                    <span className="block text-[8px] font-semibold leading-none">Day</span>
                    <span className="block leading-tight">{day}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HABITS.map((habit, index) => (
                <tr key={habit} className="hdc-row">
                  <td className="hdc-habit border border-slate-400 px-1 py-2 text-left text-[11px] font-medium text-slate-800">
                    {index + 1}. {habit}
                  </td>
                  {DAYS.map((day) => (
                    <td
                      key={day}
                      className="pointer-events-none h-8 select-none border border-slate-400 bg-white"
                    />
                  ))}
                </tr>
              ))}
              <tr className="hdc-score">
                <td className="hdc-habit border border-slate-400 bg-amber-50 px-1 py-2 text-left text-[11px] font-bold text-slate-900">
                  Daily score
                </td>
                {DAYS.map((day) => (
                  <td
                    key={day}
                    className="border border-slate-400 bg-amber-50 px-0.5 py-1 text-[9px] font-semibold text-slate-700"
                  >
                    __ / 5
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <div className="hdc-bottom mt-3 flex flex-wrap items-end justify-between gap-3 text-sm">
          <p>
            <span className="font-semibold">Weight:</span>{' '}
            <span className="inline-block min-w-[5rem] border-b border-slate-500">&nbsp;</span>
          </p>
          <p>
            <span className="font-semibold">BP:</span>{' '}
            <span className="inline-block min-w-[5rem] border-b border-slate-500">&nbsp;</span>
          </p>
          <p>
            <span className="font-semibold">Doctor&apos;s signature:</span>{' '}
            <span className="inline-block min-w-[8rem] border-b border-slate-500">&nbsp;</span>
          </p>
        </div>

        <div className="hdc-foot mt-3 flex items-end justify-between gap-3 border-t border-slate-300 pt-2">
          <div className="text-xs text-slate-700">
            <p className="font-semibold">WhatsApp HOMA team: 99637 21999</p>
            <p className="mt-0.5">Educational self-tracking only; not medical advice.</p>
            <p className="mt-0.5 text-[11px] text-slate-500">Day 1 to Day 30 · tick each completed habit</p>
          </div>
          <div className="hdc-qr flex h-[88px] w-[88px] shrink-0 items-center justify-center bg-white p-1.5">
            <img
              src="/images/qr/qr-ios.png"
              alt="HOMA Healthcare Center website QR code"
              width={80}
              height={80}
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      </article>
    </>
  );
}
