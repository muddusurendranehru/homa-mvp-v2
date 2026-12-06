import AlcoholRiskCalculator from "../../../components/AlcoholRiskCalculator";

export default function AlcoholCalculatorPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        HOMA Clinical Calculators: Alcohol & Liver Risk
      </h1>
      <AlcoholRiskCalculator />
    </main>
  );
}
