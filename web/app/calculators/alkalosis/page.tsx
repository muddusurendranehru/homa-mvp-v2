import type { Metadata } from 'next';
import AbgAlkalosisCalculator from '@/components/AbgAlkalosisCalculator';

export const metadata: Metadata = {
  title: 'ABG Alkalosis Calculator (pH > 7.45) | HOMA Healthcare Center',
  description:
    'Clinician ABG pathway for alkalosis (pH > 7.45): calculated bicarbonate, metabolic vs respiratory alkalosis, expected PaCO2 compensation, and mixed-disorder flags. No patient data stored.',
};

export default function AbgAlkalosisPage() {
  return <AbgAlkalosisCalculator />;
}
