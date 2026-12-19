import type { Metadata } from 'next';
import ArdsOxygenationCalculator from '@/components/ArdsOxygenationCalculator';

export const metadata: Metadata = {
  title: 'ARDS & Oxygenation Calculator (P/F, FiO2, PEEP, Berlin) | HOMA Healthcare Center',
  description:
    'Five-step clinician calculator for PaO2, estimated or precise FiO2, P/F ratio, PEEP >=5, and Berlin ARDS criteria. No patient data stored.',
};

export default function ArdsCalculatorPage() {
  return <ArdsOxygenationCalculator />;
}
