import React, { useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Copy, Download, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../LandingPage/components/Navbar';
import Footer from '../LandingPage/components/Footer';
import {
  QUICK_AMOUNTS,
  INTEREST_FREQUENCIES,
  CALCULATION_MODES,
  buildPeriodAmortization,
  calculateLoanEmi,
  formatInr,
  formatInrCompact,
  getEmiInsights,
  getInstallmentLabel,
  getPeriodsPerYear,
  parseInrInput,
} from '../../utils/emiCalculator';
import { downloadEmiScheduleExcel } from '../../utils/emiScheduleExport';

ChartJS.register(ArcElement, Tooltip, Legend);

const ACCENT = '#00B386';

const DEFAULT_LOAN = 1000000;
const DEFAULT_RATE = 10.5;
const DEFAULT_TENURE_YEARS = 20;
const DEFAULT_FREQUENCY = 'monthly';
const DEFAULT_MORATORIUM_MONTHS = 0;
const DEFAULT_CALCULATION_MODE = 'principal_fixed';
const EMI_MIN = 1000;
const EMI_MAX = 500000;
const LOAN_MIN = 10000;
const LOAN_MAX = 10000000;
const RATE_MIN = 1;
const RATE_MAX = 30;
const TENURE_MIN = 1;
const TENURE_MAX = 30;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function SliderField({ label, suffix, value, min, max, step, onChange, formatDisplay }) {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <motion.div layout className="space-y-3">
      <motion.div layout className="flex items-center justify-between gap-3">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        <div className="flex items-center rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 min-w-[7.5rem] focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500/30 transition-all">
          {suffix === '₹' && <span className="text-gray-400 text-sm">₹</span>}
          <input
            type="text"
            inputMode="decimal"
            value={formatDisplay(value)}
            onChange={(e) => onChange(parseInrInput(e.target.value))}
            className="w-full text-right text-sm font-semibold text-gray-900 outline-none bg-transparent ml-1"
            aria-label={label}
          />
          {suffix === '%' && <span className="text-gray-400 text-sm ml-1">%</span>}
          {suffix === 'Yr' && <span className="text-gray-400 text-sm ml-1">Yr</span>}
          {suffix === 'Mo' && <span className="text-gray-400 text-sm ml-1">Mo</span>}
        </div>
      </motion.div>
      <div className="relative">
        <div
          className="absolute top-1/2 left-0 h-1 -translate-y-1/2 rounded-full bg-emerald-500 pointer-events-none"
          style={{ width: `${pct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="emi-range relative z-10 w-full"
          aria-label={`${label} slider`}
        />
      </div>
    </motion.div>
  );
}

function ReadOnlyMetric({ label, value }) {
  return (
    <motion.div
      layout
      className="rounded-lg border border-gray-100 bg-gray-50/80 px-3 py-2.5"
    >
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-semibold text-gray-900 mt-0.5 tabular-nums">{value}</p>
    </motion.div>
  );
}

function SummaryLine({ label, value, highlight }) {
  return (
    <motion.div
      layout
      className={`flex items-center justify-between py-3.5 px-4 border-b border-gray-100 last:border-0 ${
        highlight ? 'bg-emerald-50/60' : ''
      }`}
    >
      <span className="text-sm text-gray-600">{label}</span>
      <span
        className={`text-sm font-semibold tabular-nums ${
          highlight ? 'text-emerald-600 text-base' : 'text-gray-900'
        }`}
      >
        {value}
      </span>
    </motion.div>
  );
}

const DEFAULT_FIXED_EMI = Math.round(
  calculateLoanEmi({
    principal: DEFAULT_LOAN,
    annualRatePercent: DEFAULT_RATE,
    tenureYears: DEFAULT_TENURE_YEARS,
    periodsPerYear: 12,
    moratoriumMonths: 0,
  }).emi,
);

const EmiCalculatorPage = () => {
  const [loanAmount, setLoanAmount] = useState(DEFAULT_LOAN);
  const [fixedInstallment, setFixedInstallment] = useState(DEFAULT_FIXED_EMI);
  const [calculationMode, setCalculationMode] = useState(DEFAULT_CALCULATION_MODE);
  const [interestRate, setInterestRate] = useState(DEFAULT_RATE);
  const [tenureYears, setTenureYears] = useState(DEFAULT_TENURE_YEARS);
  const [interestFrequency, setInterestFrequency] = useState(DEFAULT_FREQUENCY);
  const [moratoriumMonths, setMoratoriumMonths] = useState(DEFAULT_MORATORIUM_MONTHS);

  const isEmiFixed = calculationMode === 'emi_fixed';

  const periodsPerYear = useMemo(
    () => getPeriodsPerYear(interestFrequency),
    [interestFrequency],
  );

  const moratoriumMax = tenureYears * 12;

  const loanResult = useMemo(
    () =>
      calculateLoanEmi({
        principal: loanAmount,
        annualRatePercent: interestRate,
        tenureYears,
        periodsPerYear,
        moratoriumMonths,
        calculationMode,
        fixedInstallment,
      }),
    [
      loanAmount,
      interestRate,
      tenureYears,
      periodsPerYear,
      moratoriumMonths,
      calculationMode,
      fixedInstallment,
    ],
  );

  const {
    emi,
    totalInterest,
    totalAmount,
    totalInstallments,
    moratoriumPeriods,
    repaymentPeriods,
    computedPrincipal,
  } = loanResult;

  const effectivePrincipal = isEmiFixed ? computedPrincipal : loanAmount;

  const installmentLabel = useMemo(
    () => getInstallmentLabel(interestFrequency),
    [interestFrequency],
  );

  const schedulePeriodLabel = useMemo(() => {
    const map = {
      monthly: 'Month',
      quarterly: 'Quarter',
      halfyearly: 'Half-year',
      yearly: 'Year',
    };
    return map[interestFrequency] ?? 'Period';
  }, [interestFrequency]);

  const insights = useMemo(
    () => getEmiInsights(effectivePrincipal, totalInterest, totalAmount, emi),
    [effectivePrincipal, totalInterest, totalAmount, emi],
  );

  const scheduleRows = useMemo(
    () =>
      buildPeriodAmortization({
        principal: effectivePrincipal,
        annualRatePercent: interestRate,
        tenureYears,
        periodsPerYear,
        moratoriumMonths,
        installmentAmount: emi,
      }),
    [
      effectivePrincipal,
      interestRate,
      tenureYears,
      periodsPerYear,
      moratoriumMonths,
      emi,
    ],
  );

  const doughnutData = useMemo(
    () => ({
      labels: ['Principal', 'Interest'],
      datasets: [
        {
          data: [effectivePrincipal, totalInterest],
          backgroundColor: ['#6366f1', ACCENT],
          borderWidth: 0,
          hoverOffset: 4,
        },
      ],
    }),
    [effectivePrincipal, totalInterest],
  );

  const resetAll = useCallback(() => {
    setLoanAmount(DEFAULT_LOAN);
    setFixedInstallment(DEFAULT_FIXED_EMI);
    setCalculationMode(DEFAULT_CALCULATION_MODE);
    setInterestRate(DEFAULT_RATE);
    setTenureYears(DEFAULT_TENURE_YEARS);
    setInterestFrequency(DEFAULT_FREQUENCY);
    setMoratoriumMonths(DEFAULT_MORATORIUM_MONTHS);
    toast.success('Reset to defaults');
  }, []);

  const copySummary = useCallback(async () => {
    const freqLabel =
      INTEREST_FREQUENCIES.find((f) => f.id === interestFrequency)?.label ?? interestFrequency;
    const text = [
      `Mode: ${isEmiFixed ? 'EMI fixed' : 'Principal fixed'}`,
      `${installmentLabel}: ${formatInr(emi)}`,
      `Loan: ${formatInr(effectivePrincipal)} @ ${interestRate}% p.a. for ${tenureYears} years`,
      `Interest frequency: ${freqLabel} | Moratorium: ${moratoriumMonths} months`,
      `Periods per year: ${periodsPerYear} | Total installments: ${totalInstallments}`,
      `Total interest: ${formatInr(totalInterest)}`,
      `Total amount: ${formatInr(totalAmount)}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied');
    } catch {
      toast.error('Could not copy');
    }
  }, [
    emi,
    installmentLabel,
    effectivePrincipal,
    isEmiFixed,
    interestRate,
    tenureYears,
    interestFrequency,
    moratoriumMonths,
    periodsPerYear,
    totalInstallments,
    totalInterest,
    totalAmount,
  ]);

  const handleExportExcel = useCallback(async () => {
    try {
      await downloadEmiScheduleExcel({
        rows: scheduleRows,
        periodLabel: schedulePeriodLabel,
        loanAmount: effectivePrincipal,
        interestRate,
        tenureYears,
        interestFrequency,
        periodsPerYear,
        totalInstallments,
        moratoriumMonths,
        moratoriumPeriods,
        emi,
        totalInterest,
        totalAmount,
        installmentLabel,
        calculationMode,
      });
      toast.success('Excel downloaded');
    } catch (err) {
      if (import.meta.env.DEV) console.error('Excel export failed:', err);
      toast.error('Could not download Excel');
    }
  }, [
    scheduleRows,
    schedulePeriodLabel,
    effectivePrincipal,
    interestRate,
    tenureYears,
    interestFrequency,
    periodsPerYear,
    totalInstallments,
    moratoriumMonths,
    moratoriumPeriods,
    emi,
    totalInterest,
    totalAmount,
    installmentLabel,
    calculationMode,
  ]);

  return (
    <div className="min-h-screen bg-gray-50 font-['Inter',system-ui,sans-serif]">
      <style>{`
        .emi-range {
          height: 4px;
          border-radius: 9999px;
          background: #e5e7eb;
          appearance: none;
          width: 100%;
        }
        .emi-range::-webkit-slider-thumb {
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #fff;
          cursor: pointer;
          border: 2px solid ${ACCENT};
          box-shadow: 0 1px 3px rgba(0,0,0,0.12);
        }
        .emi-range::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #fff;
          cursor: pointer;
          border: 2px solid ${ACCENT};
        }
      `}</style>

      <Navbar />

      <main className="pt-28 pb-16 px-4 sm:px-6 max-w-5xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center mb-8">
          EMI Calculator
        </h1>

        <motion.div
          layout
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
        >
          <motion.div layout className="grid lg:grid-cols-2 lg:items-start">
            <motion.div layout className="p-6 sm:p-8 lg:border-r border-gray-100 space-y-7">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                  Loan details
                </h2>
                <button
                  type="button"
                  onClick={resetAll}
                  className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
                  title="Reset"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Calculation mode</label>
                <div className="inline-flex w-full rounded-lg border border-gray-200 p-0.5 bg-gray-50">
                  {CALCULATION_MODES.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setCalculationMode(mode.id)}
                      className={`flex-1 px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors ${
                        calculationMode === mode.id
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-500">
                  {isEmiFixed
                    ? 'Set your installment — we derive the loan principal.'
                    : 'Set loan amount — we calculate the installment.'}
                </p>
              </div>

              {isEmiFixed ? (
                <SliderField
                  label={installmentLabel}
                  suffix="₹"
                  value={fixedInstallment}
                  min={EMI_MIN}
                  max={EMI_MAX}
                  step={500}
                  onChange={(v) => setFixedInstallment(clamp(v, EMI_MIN, EMI_MAX))}
                  formatDisplay={(v) => v.toLocaleString('en-IN')}
                />
              ) : (
                <>
                  <SliderField
                    label="Loan amount"
                    suffix="₹"
                    value={loanAmount}
                    min={LOAN_MIN}
                    max={LOAN_MAX}
                    step={10000}
                    onChange={(v) => setLoanAmount(clamp(v, LOAN_MIN, LOAN_MAX))}
                    formatDisplay={(v) => v.toLocaleString('en-IN')}
                  />
                  <div className="flex flex-wrap gap-1.5 -mt-3">
                    {QUICK_AMOUNTS.map((chip) => (
                      <button
                        key={chip.value}
                        type="button"
                        onClick={() => setLoanAmount(chip.value)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                          loanAmount === chip.value
                            ? 'bg-emerald-500 text-white border-emerald-500'
                            : 'border-gray-200 text-gray-600 hover:border-emerald-400'
                        }`}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </>
              )}

              <SliderField
                label="Interest rate (p.a.)"
                suffix="%"
                value={interestRate}
                min={RATE_MIN}
                max={RATE_MAX}
                step={0.1}
                onChange={(v) => setInterestRate(clamp(v, RATE_MIN, RATE_MAX))}
                formatDisplay={(v) => String(Number(v.toFixed(1)))}
              />

              <SliderField
                label="Tenure (years)"
                suffix="Yr"
                value={tenureYears}
                min={TENURE_MIN}
                max={TENURE_MAX}
                step={1}
                onChange={(v) => {
                  const years = clamp(Math.round(v), TENURE_MIN, TENURE_MAX);
                  setTenureYears(years);
                  setMoratoriumMonths((m) => Math.min(m, years * 12));
                }}
                formatDisplay={(v) => String(v)}
              />

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Interest frequency</label>
                <select
                  value={interestFrequency}
                  onChange={(e) => setInterestFrequency(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-medium text-gray-900 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 outline-none"
                  aria-label="Interest frequency"
                >
                  {INTEREST_FREQUENCIES.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>

              <SliderField
                label="Moratorium period"
                suffix="Mo"
                value={moratoriumMonths}
                min={0}
                max={moratoriumMax}
                step={1}
                onChange={(v) =>
                  setMoratoriumMonths(clamp(Math.round(v), 0, moratoriumMax))
                }
                formatDisplay={(v) => String(v)}
              />
              <p className="text-xs text-gray-500 -mt-4">
                During moratorium, only interest is paid (no principal). Max {moratoriumMax}{' '}
                months for selected tenure.
              </p>
            </motion.div>

            <motion.div layout className="p-6 sm:p-8 bg-gray-50/50 flex flex-col gap-4">
              <motion.div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                    {installmentLabel}
                  </p>
                  <motion.p
                    key={Math.round(emi)}
                    initial={{ opacity: 0.6 }}
                    animate={{ opacity: 1 }}
                    className="text-3xl sm:text-4xl font-bold text-gray-900 mt-0.5 tabular-nums"
                  >
                    {formatInr(emi)}
                  </motion.p>
                  {moratoriumPeriods > 0 && (
                    <p className="text-xs text-gray-500 mt-0.5">
                      After moratorium · interest-only before that
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={copySummary}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </button>
              </motion.div>

              <motion.div layout className="rounded-xl border border-gray-200 bg-white overflow-hidden">
                <SummaryLine
                  label={isEmiFixed ? 'Loan amount (derived)' : 'Principal amount'}
                  value={formatInr(effectivePrincipal)}
                />
                <SummaryLine label="Total interest" value={formatInr(totalInterest)} />
                <SummaryLine label="Total amount" value={formatInr(totalAmount)} highlight />
              </motion.div>

              <motion.div
                layout
                className="rounded-xl border border-gray-200 bg-white p-4 space-y-3"
              >
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="relative w-[132px] h-[132px] shrink-0">
                  <Doughnut
                    data={doughnutData}
                    options={{
                      cutout: '70%',
                      plugins: {
                        legend: { display: false },
                        tooltip: {
                          callbacks: {
                            label: (ctx) => `${ctx.label}: ${formatInr(ctx.raw)}`,
                          },
                        },
                      },
                    }}
                  />
                  <motion.div layout className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] text-gray-500 uppercase">Interest</span>
                    <span className="text-base font-bold text-emerald-600">
                      {insights.interestShare.toFixed(0)}%
                    </span>
                  </motion.div>
                </div>
                <div className="flex-1 space-y-2 text-sm w-full">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-indigo-500 shrink-0" />
                    <span className="text-gray-600">Principal</span>
                    <span className="ml-auto font-medium text-gray-900">
                      {formatInrCompact(effectivePrincipal)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
                    <span className="text-gray-600">Interest</span>
                    <span className="ml-auto font-medium text-gray-900">
                      {formatInrCompact(totalInterest)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pt-1 border-t border-gray-100">
                    <span className="text-gray-600">Interest / principal</span>
                    <span className="ml-auto font-medium text-gray-900">
                      {(insights.interestToPrincipalRatio * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-gray-100">
                  <ReadOnlyMetric label="Periods per year" value={String(periodsPerYear)} />
                  <ReadOnlyMetric
                    label="Total installments"
                    value={String(totalInstallments)}
                  />
                  <ReadOnlyMetric
                    label="Repayment installments"
                    value={String(repaymentPeriods)}
                  />
                  <ReadOnlyMetric
                    label="Mode"
                    value={isEmiFixed ? 'EMI fixed' : 'Principal fixed'}
                  />
                </div>
                {moratoriumPeriods > 0 && (
                  <p className="text-xs text-amber-700">
                    Moratorium: {moratoriumPeriods} of {totalInstallments} installments (
                    {repaymentPeriods} repayments).
                  </p>
                )}
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.div
          layout
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-8 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-4 border-b border-gray-100">
            <motion.div layout>
              <h2 className="text-base font-semibold text-gray-900">Amortization schedule</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {schedulePeriodLabel}-wise ·{' '}
                {INTEREST_FREQUENCIES.find((f) => f.id === interestFrequency)?.label} compounding
              </p>
            </motion.div>
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 self-start sm:self-center"
            >
              <Download className="w-3.5 h-3.5" />
              Excel
            </button>
          </div>

          <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="sticky top-0 bg-gray-50 border-b border-gray-100">
                <tr className="text-xs text-gray-500 uppercase tracking-wide">
                  <th className="py-3 px-5 text-left font-medium">{schedulePeriodLabel}</th>
                  <th className="py-3 px-4 text-right font-medium">Principal</th>
                  <th className="py-3 px-4 text-right font-medium">Interest</th>
                  <th className="py-3 px-4 text-right font-medium">Payment</th>
                  <th className="py-3 px-5 text-right font-medium">Balance</th>
                </tr>
              </thead>
              <tbody>
                {scheduleRows.map((row) => (
                  <tr
                    key={row.period}
                    className={`border-b border-gray-50 hover:bg-gray-50/80 ${
                      row.phase === 'moratorium' ? 'bg-amber-50/40' : ''
                    }`}
                  >
                    <td className="py-2.5 px-5 text-gray-900">
                      {row.period}
                      {row.phase === 'moratorium' && (
                        <span className="ml-1.5 text-[10px] font-medium text-amber-700 uppercase">
                          Moratorium
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-right text-gray-700">
                      {formatInr(row.principal)}
                    </td>
                    <td className="py-2.5 px-4 text-right text-gray-500">
                      {formatInr(row.interest)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-medium text-gray-900">
                      {formatInr(row.emi)}
                    </td>
                    <td className="py-2.5 px-5 text-right text-gray-600">
                      {formatInr(row.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default EmiCalculatorPage;
