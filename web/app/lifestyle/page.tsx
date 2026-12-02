import { Metadata } from 'next';
import AppShell from '@/components/AppShell';

export const metadata: Metadata = {
  title: 'Healthy Daily Habits & Resources | HOMA Healthcare Center',
  description: 'General wellness information on diets, wearables and lifestyle habits.',
};

const products = [
  { category: "Wearables", name: "Digital Thermometer", image: "/images/lifestyle/thermometer.webp", asin: "B0CVFW395W" },
  { category: "Wearables", name: "Infrared Thermometer", image: "/images/lifestyle/infrared-thermometer.webp", asin: "B08D7RT6KV" },
  { category: "Wearables", name: "Glucometer", image: "/images/lifestyle/glucometer.webp", asin: "B0GSVCQDTG" },
  { category: "Wearables", name: "Pulse Oximeter", image: "/images/lifestyle/oximeter.webp", asin: "B00B80JEGC" },
  { category: "Wearables", name: "BP Monitor (Omron)", image: "/images/lifestyle/bp-monitor.webp", asin: "B0GVFMPDM5" },
  { category: "Wearables", name: "BP Monitor", image: "/images/lifestyle/bp-monitor-2.webp", asin: "B01N14XN87" },
  { category: "Healthy Eating", name: "Organic Red Rice", image: "/images/lifestyle/red-rice.webp", asin: "B09K5P2ZPN" },
  { category: "Healthy Eating", name: "Organic Jaggery Powder", image: "/images/lifestyle/jaggery.webp", asin: "B0H1CW5VSB" },
  { category: "Healthy Eating", name: "Cold-Pressed Olive Oil", image: "/images/lifestyle/olive-oil.webp", asin: "B0D22ZGYXD" },
  { category: "Healthy Eating", name: "Rock Salt", image: "/images/lifestyle/rock-salt.webp", asin: "B089TZ178Q" },
  { category: "Healthy Eating", name: "Multigrain Atta", image: "/images/lifestyle/multigrain-atta.webp", asin: "B0H8SDGDT1" },
  { category: "Exercise Trackers", name: "Sleep & Fitness Smart Band", image: "/images/lifestyle/smart-band.webp", asin: "B0GKRGHNQ1" },
  { category: "Exercise Trackers", name: "Women's Smartwatch", image: "/images/lifestyle/smartwatch.webp", asin: "B0GXB29RTD" },
  { category: "Lifestyle Gadgets", name: "Liquid Hand Wash", image: "/images/lifestyle/hand-wash.webp", asin: "B0CN3PLZF3" },
  { category: "Lifestyle Gadgets", name: "Body Scrub Soap", image: "/images/lifestyle/body-soap.webp", asin: "B0BFWWPH8R" },
];

const categoryOrder = ["Wearables", "Healthy Eating", "Exercise Trackers", "Lifestyle Gadgets"];

export default function LifestylePage() {
  return (
    <AppShell>
      <div className="w-full max-w-6xl mx-auto space-y-8 py-6 px-4 sm:px-6">
        <header className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Healthy Daily Habits & Resources</h1>
          <p className="mt-2 text-sm text-slate-600">
            Wellness Tip: everyday items for home routines. General information only.
          </p>
        </header>

        {categoryOrder.map((category) => (
          <section key={category} className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-800">{category}</h2>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {products
                .filter((item) => item.category === category)
                .map((item) => (
                  <article key={item.asin} className="flex flex-col rounded-lg border border-slate-200 bg-white p-3">
                    <div className="flex h-28 items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="max-h-28 w-full object-contain"
                      />
                    </div>
                    <h3 className="mt-2 text-sm font-medium text-slate-900">{item.name}</h3>
                    <a
                      href={`https://www.amazon.in/dp/${item.asin}?tag=homaclinics01-21`}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      className="mt-3 rounded-md bg-slate-900 px-2 py-1.5 text-center text-xs font-medium text-white"
                    >
                      View on Amazon
                    </a>
                  </article>
                ))}
            </div>
          </section>
        ))}

        <p className="text-center text-xs text-slate-500">
          As an Amazon Associate I earn from qualifying purchases. Prices and availability are set by Amazon. This page is general information, not medical advice.
        </p>
      </div>
    </AppShell>
  );
}
