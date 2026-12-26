import type { Metadata } from 'next';
import HomaDailyChart from '@/components/HomaDailyChart';

export const metadata: Metadata = {
  title: 'HOMA Healthcare Center — 30-Day Habit Chart',
  description:
    'Printable 30-day habit chart from HOMA Healthcare Center. Educational self-tracking only; not medical advice.',
};

export default function FridgeChartPage() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-3 pb-6 pt-32 sm:px-4 sm:pt-36 print:p-0">
      <HomaDailyChart />
    </div>
  );
}
