/**
 * Homepage photo sections: Free Screening Camps, MEND trust spotlight, Visit the Clinic.
 * Featured camp entries use next/image; legacy grid uses plain <img loading="lazy">.
 * Patient faces are blurred in the source images. No names, numbers or results in captions.
 */

import Image from "next/image";

type Photo = { src: string; alt: string; caption: string; pos?: string };

type CampPhoto = { src: string; alt: string; caption: string };

type ScreeningCampEntry = {
  title: string;
  line: string;
  photos: CampPhoto[];
};

/** Newest camp events first */
const SCREENING_CAMP_ENTRIES: ScreeningCampEntry[] = [
  {
    title: "World Diabetes Day Free Screening Camp — 14 Nov 2026",
    line: "HOMA Healthcare Center and Surendra Nehru Hospital (SNH), Hyderabad, ran a free diabetes screening and awareness camp on World Diabetes Day. 50 people screened, with free sugar testing and diabetes counselling for patients and families.",
    photos: [
      {
        src: "/images/camps/world-diabetes-day-2026/world-diabetes-day-2026-doctor.webp",
        alt: "Dr Muddu Surendra Nehru, M.D., with a patient at the World Diabetes Day camp, SNH Hyderabad",
        caption: "Dr Muddu Surendra Nehru, M.D., with a patient at the World Diabetes Day camp, SNH Hyderabad",
      },
      {
        src: "/images/camps/world-diabetes-day-2026/world-diabetes-day-2026-test.webp",
        alt: "Free blood sugar testing for patients and families",
        caption: "Free blood sugar testing for patients and families",
      },
      {
        src: "/images/camps/world-diabetes-day-2026/world-diabetes-day-2026-hall.webp",
        alt: "Patients and families at the SNH waiting hall",
        caption: "Patients and families at the SNH waiting hall",
      },
    ],
  },
];

const screening: Photo[] = [
  { src: "/images/homa-lions-ramagundam-camp.jpg", alt: "Dr. Muddu Surendra Nehru MD with Lions Club of Ramagundam members at a diabetes screening camp", caption: "Diabetes screening camp with Lions Club of Ramagundam", pos: "center 40%" },
  { src: "/images/homa-bp-check-1.jpg", alt: "Health worker doing a check-up at a free screening camp", caption: "Check-up at a free camp" },
  { src: "/images/homa-bp-check-2.jpg", alt: "Health worker checking a patient at a screening camp", caption: "Basic health check" },
  { src: "/images/homa-sugar-test-1.jpg", alt: "Finger-prick sugar test at a screening camp", caption: "Finger-prick sugar test" },
  { src: "/images/homa-sugar-test-2.jpg", alt: "Blood sugar test being done for an elderly patient", caption: "Sugar screening for seniors" },
  { src: "/images/homa-sugar-test-3.jpg", alt: "Blood sugar test at a community screening camp", caption: "Community sugar screening" },
];

const MEND_TRUST_CAPTION =
  "MEND 2026 — Outstanding Clinical Award · Dr. Muddu Surendra Nehru, M.D.";

function CampEntryGallery({ photos }: { photos: CampPhoto[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 justify-items-center max-w-[1008px] mx-auto">
      {photos.map((p) => (
        <figure key={p.src} className="m-0 w-full max-w-[320px]">
          <div
            className="relative w-full overflow-hidden rounded-lg bg-gray-100"
            style={{ aspectRatio: "4 / 5" }}
          >
            <Image
              src={p.src}
              alt={p.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
              className="object-cover"
              loading="lazy"
            />
          </div>
          <figcaption className="mt-2 text-xs md:text-sm text-gray-700 text-center leading-snug">
            {p.caption}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function PhotoGrid({ photos }: { photos: Photo[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4 max-w-4xl mx-auto">
      {photos.map((p) => (
        <figure key={p.src} className="m-0">
          <div className="w-full overflow-hidden rounded-lg bg-gray-100" style={{ aspectRatio: "4 / 3" }}>
            <img src={p.src} alt={p.alt} loading="lazy" decoding="async" className="w-full h-full object-cover" style={p.pos ? { objectPosition: p.pos } : undefined} />
          </div>
          <figcaption className="mt-1 text-xs md:text-sm text-gray-700 text-center">{p.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

export function FreeScreeningCamps() {
  return (
    <section id="screening-camps" className="bg-white py-12 px-4">
      <div className="text-center max-w-3xl mx-auto mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-[#07153a]">Free Screening Camps</h2>
        <p className="mt-3 text-gray-700">
          Dr. Muddu Surendra Nehru MD and the HOMA Healthcare Center team run free sugar and blood pressure screening camps for the community.
        </p>
      </div>
      <div className="max-w-3xl mx-auto mb-10 space-y-10 px-2">
        {SCREENING_CAMP_ENTRIES.map((entry) => (
          <article key={entry.title} className="text-center">
            <h3 className="text-lg md:text-xl font-bold text-[#07153a]">{entry.title}</h3>
            <p className="mt-3 text-sm md:text-base text-gray-700 leading-relaxed">{entry.line}</p>
            <div className="mt-6">
              <CampEntryGallery photos={entry.photos} />
            </div>
          </article>
        ))}
      </div>
      <PhotoGrid photos={screening} />
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
        <a href="/health-check" className="flex items-center justify-center min-h-[44px] text-center bg-orange-500 hover:bg-orange-600 text-white font-semibold px-5 py-3 rounded-lg">Try Free Health Check →</a>
        <a href="https://wa.me/919963721999?text=Hi%20HOMA%2C%20I%20am%20interested%20in%20free%20screening%20camps" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center min-h-[44px] text-center bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-3 rounded-lg">WhatsApp: I'm interested</a>
      </div>
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-xl mx-auto">
        <a href="https://docs.google.com/forms/d/e/1FAIpQLScFyqzVxG4DzDlEgCHFlwNnPbo6Iz1jHLPHrxdQKQBwA9fEcQ/viewform" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center min-h-[44px] text-center border border-[#07153a] text-[#07153a] hover:bg-gray-50 text-sm font-medium px-4 py-2 rounded-lg">Become a Health Volunteer →</a>
        <a href="https://wa.me/919963721999?text=Hi%20HOMA%2C%20I%20would%20like%20to%20donate%20%2F%20support%20free%20screening%20camps" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center min-h-[44px] text-center border border-[#07153a] text-[#07153a] hover:bg-gray-50 text-sm font-medium px-4 py-2 rounded-lg">Donate / Support</a>
      </div>
    </section>
  );
}

/** Single MEND award photo on the homepage for trust — full gallery lives on /conferences */
export function MendTrustAward() {
  return (
    <section id="clinical-trust" className="bg-[#f8f7f3] py-10 px-4" aria-labelledby="mend-trust-title">
      <div className="max-w-2xl mx-auto text-center">
        <h2 id="mend-trust-title" className="text-xl md:text-2xl font-bold text-[#07153a]">
          Clinical recognition
        </h2>
        <p className="mt-2 text-sm md:text-base text-gray-700">
          Peer honours for work on insulin resistance, TyG index research, and metabolic medicine
          education — not a promise of individual outcomes.
        </p>
        <figure className="mt-6 m-0">
          <div className="w-full overflow-hidden rounded-xl bg-gray-100 shadow-md" style={{ aspectRatio: "16 / 10" }}>
            <img
              src="/images/conferences/mend-2026/mend-2026-award-02.jpg"
              alt="Dr. Muddu Surendra Nehru receiving the MEND 2026 Outstanding Clinical Award"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
              style={{ objectPosition: "center 35%" }}
            />
          </div>
          <figcaption className="mt-3 text-sm md:text-base font-semibold text-[#1e3a8a]">
            {MEND_TRUST_CAPTION}
          </figcaption>
        </figure>
        <p className="mt-4">
          <a href="/conferences" className="text-[#0d9488] font-semibold underline hover:text-[#0f766e]">
            See all conference &amp; lecture photos →
          </a>
        </p>
        <div className="mt-8 grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 max-w-4xl mx-auto">
          <div className="relative w-full overflow-hidden rounded-lg bg-gray-100 aspect-[4/3]">
            <Image
              src="/images/home-sections/lions-club-talk-panel.webp"
              alt="Dr Muddu Surendra Nehru, M.D., speaking on diabetes, obesity and heart health at Lions Club, Hyderabad"
              fill
              sizes="(max-width: 399px) 100vw, (max-width: 1023px) 50vw, 320px"
              className="object-cover object-top"
              loading="lazy"
            />
          </div>
          <div className="relative w-full overflow-hidden rounded-lg bg-gray-100 aspect-[4/3]">
            <Image
              src="/images/home-sections/lions-club-talk-audience.webp"
              alt="Dr Muddu Surendra Nehru, M.D., speaking on diabetes, obesity and heart health at Lions Club, Hyderabad"
              fill
              sizes="(max-width: 399px) 100vw, (max-width: 1023px) 50vw, 320px"
              className="object-cover object-top"
              loading="lazy"
            />
          </div>
          <div className="relative w-full overflow-hidden rounded-lg bg-gray-100 aspect-[4/3]">
            <Image
              src="/images/home-sections/lions-club-felicitation.webp"
              alt="Dr Muddu Surendra Nehru, M.D., felicitated after his guest lecture on central obesity and HOMA-IR, Lions Club, Hyderabad"
              fill
              sizes="(max-width: 399px) 100vw, (max-width: 1023px) 50vw, 320px"
              className="object-cover object-top"
              loading="lazy"
            />
          </div>
        </div>
        <p className="mt-3 text-xs md:text-sm text-gray-700 text-center leading-snug">
          Dr Muddu Surendra Nehru, M.D., guest lecture on diabetes, obesity and heart health, Lions Club, Hyderabad.
        </p>
      </div>
    </section>
  );
}

export function VisitClinic() {
  return (
    <section id="visit-clinic" className="bg-white py-12 px-4">
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="w-full overflow-hidden rounded-lg bg-gray-100" style={{ aspectRatio: "4 / 3" }}>
          <img src="/images/homa-clinic-team-premier.jpg" alt="Dr. Muddu Surendra Nehru MD with the HOMA Healthcare Center team" loading="lazy" decoding="async" className="w-full h-full object-cover" />
        </div>
        <div className="w-full overflow-hidden rounded-lg bg-gray-100 md:order-none" style={{ aspectRatio: "16 / 9" }}>
          <img src="/images/homa-premier-front.jpg" alt="Dr. Muddu Surendra Nehru MD outside Premier Hospital" loading="lazy" decoding="async" className="w-full h-full object-cover" style={{ objectPosition: "center 40%" }} />
        </div>
        <div className="w-full overflow-hidden rounded-lg bg-gray-100" style={{ aspectRatio: "16 / 9" }}>
          <img src="/images/homa-consultation-room.jpg" alt="Dr. Muddu Surendra Nehru MD in the consultation room at HOMA Healthcare Center" loading="lazy" decoding="async" className="w-full h-full object-cover" style={{ objectPosition: "center 40%" }} />
        </div>
        <div className="text-center md:text-left">
          <h2 className="text-2xl md:text-3xl font-bold text-[#07153a]">Visit HOMA Healthcare Center</h2>
          <p className="mt-3 text-gray-700">
            Meet Dr. Muddu Surendra Nehru MD at HOMA Healthcare Center, Gachibowli, Hyderabad.
          </p>
          <p className="mt-2 text-gray-700">Clinic hours: Monday to Friday, 7 PM to 9 PM</p>
          <p className="mt-2 text-gray-700">Phone: +91 99637 21999</p>
        </div>
      </div>
    </section>
  );
}
