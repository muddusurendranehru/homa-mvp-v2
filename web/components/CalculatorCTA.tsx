import Link from 'next/link';

export default function CalculatorCTA() {
  return (
    <section className="space-y-3">
      <Link
        href="/communities"
        className="inline-flex min-h-12 items-center justify-center rounded-xl bg-orange-500 px-5 py-3 text-base font-bold text-white"
      >
        Join our Fellowship Program
      </Link>
      <div className="flex flex-col gap-1 text-sm">
        <a
          href="https://wa.me/919963721999?text=I%20used%20the%20HOMA%20ABG%20Calculator."
          target="_blank"
          rel="noopener noreferrer"
          className="text-teal-700 underline"
        >
          WhatsApp: I&apos;m interested
        </a>
        <Link href="/tools" className="text-teal-700 underline">
          All calculators
        </Link>
      </div>
    </section>
  );
}
