import React, { useCallback, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Copy, Download, RotateCcw, ChevronDown, ChevronUp, PiggyBank } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../LandingPage/components/Navbar';
import Footer from '../LandingPage/components/Footer';
import {
  QUICK_AMOUNTS,
  buildMonthlyAmortization,
  buildMonthlyAmortizationWithPrepayment,
  buildYearlyAmortization,
  calculateEmi,
  formatInr,
  formatInrCompact,
  getEmiInsights,
  parseInrInput,
} from '../../utils/emiCalculator';
import { downloadEmiScheduleExcel } from '../../utils/emiScheduleExport';

ChartJS.register(ArcElement, Tooltip, Legend);

const ACCENT = '#00B386';

const DEFAULT_LOAN = 1000000;
const DEFAULT_RATE = 10.5;
const DEFAULT_TENURE_YEARS = 20;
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
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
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
        </div>
      </div>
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
    </div>
  );
}

function SummaryLine({ label, value, highlight }) {
  return (
    <div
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
    </div>
  );
}

const EmiCalculatorPage = () => {
  const [loanAmount, setLoanAmount] = useState(DEFAULT_LOAN);
  const [interestRate, setInterestRate] = useState(DEFAULT_RATE);
  const [tenureYears, setTenureYears] = useState(DEFAULT_TENURE_YEARS);
  const [scheduleView, setScheduleView] = useState('yearly');
  const [yearlyPrepayment, setYearlyPrepayment] = useState(0);
  const [showPrepayment, setShowPrepayment] = useState(false);

  const tenureMonths = tenureYears * 12;

  const { emi, totalInterest, totalAmount } = useMemo(
    () => calculateEmi(loanAmount, interestRate, tenureMonths),
    [loanAmount, interestRate, tenureMonths],
  );

  const insights = useMemo(
    () => getEmiInsights(loanAmount, totalInterest, totalAmount, emi),
    [loanAmount, totalInterest, totalAmount, emi],
  );

  const baselineSchedule = useMemo(
    () => buildMonthlyAmortization(loanAmount, interestRate, tenureMonths, emi),
    [loanAmount, interestRate, tenureMonths, emi],
  );

  const prepaymentResult = useMemo(() => {
    if (yearlyPrepayment <= 0) {
      return { rows: baselineSchedule, monthsSaved: 0, interestSaved: 0 };
    }
    return buildMonthlyAmortizationWithPrepayment(
      loanAmount,
      interestRate,
      tenureMonths,
      emi,
      { yearlyPrepayment },
    );
  }, [loanAmount, interestRate, tenureMonths, emi, yearlyPrepayment, baselineSchedule]);

  const activeMonthlyRows = useMemo(
    () => (yearlyPrepayment > 0 ? prepaymentResult.rows : baselineSchedule),
    [yearlyPrepayment, prepaymentResult.rows, baselineSchedule],
  );

  const scheduleRows = useMemo(() => {
    if (scheduleView === 'yearly') {
      return buildYearlyAmortization(activeMonthlyRows);
    }
    return activeMonthlyRows;
  }, [scheduleView, activeMonthlyRows]);

  const doughnutData = useMemo(
    () => ({
      labels: ['Principal', 'Interest'],
      datasets: [
        {
          data: [loanAmount, totalInterest],
          backgroundColor: ['#6366f1', ACCENT],
          borderWidth: 0,
          hoverOffset: 4,
        },
      ],
    }),
    [loanAmount, totalInterest],
  );

  const resetAll = useCallback(() => {
    setLoanAmount(DEFAULT_LOAN);
    setInterestRate(DEFAULT_RATE);
    setTenureYears(DEFAULT_TENURE_YEARS);
    setYearlyPrepayment(0);
    toast.success('Reset to defaults');
  }, []);

  const copySummary = useCallback(async () => {
    const text = [
      `Monthly EMI: ${formatInr(emi)}`,
      `Loan: ${formatInr(loanAmount)} @ ${interestRate}% for ${tenureYears} years`,
      `Total interest: ${formatInr(totalInterest)}`,
      `Total amount: ${formatInr(totalAmount)}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied');
    } catch {
      toast.error('Could not copy');
    }
  }, [emi, loanAmount, interestRate, tenureYears, totalInterest, totalAmount]);

  const handleExportExcel = useCallback(async () => {
    try {
      await downloadEmiScheduleExcel({
        rows: scheduleRows,
        viewMode: scheduleView,
        loanAmount,
        interestRate,
        tenureYears,
        emi,
        totalInterest,
        totalAmount,
      });
      toast.success('Excel downloaded');
    } catch (err) {
      if (import.meta.env.DEV) console.error('Excel export failed:', err);
      toast.error('Could not download Excel');
    }
  }, [
    scheduleRows,
    scheduleView,
    loanAmount,
    interestRate,
    tenureYears,
    emi,
    totalInterest,
    totalAmount,
  ]);

  const showPrepayCol =
    yearlyPrepayment > 0 && scheduleRows.some((r) => r.prepayment > 0);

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

        {/* Main calculator card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
        >
          <div className="grid lg:grid-cols-2">
            {/* Inputs */}
            <div className="p-6 sm:p-8 lg:border-r border-gray-100 space-y-7">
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

              <SliderField
                label="Rate of interest (p.a)"
                suffix="%"
                value={interestRate}
                min={RATE_MIN}
                max={RATE_MAX}
                step={0.1}
                onChange={(v) => setInterestRate(clamp(v, RATE_MIN, RATE_MAX))}
                formatDisplay={(v) => String(Number(v.toFixed(1)))}
              />
              <SliderField
                label="Loan tenure"
                suffix="Yr"
                value={tenureYears}
                min={TENURE_MIN}
                max={TENURE_MAX}
                step={1}
                onChange={(v) => setTenureYears(clamp(Math.round(v), TENURE_MIN, TENURE_MAX))}
                formatDisplay={(v) => String(v)}
              />

              <div className="pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowPrepayment((s) => !s)}
                  className="flex w-full items-center justify-between text-sm font-medium text-gray-700"
                >
                  <span className="flex items-center gap-2">
                    <PiggyBank className="w-4 h-4 text-emerald-600" />
                    Yearly prepayment (optional)
                  </span>
                  {showPrepayment ? (
                    <ChevronUp className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  )}
                </button>
                <AnimatePresence>
                  {showPrepayment && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-4">
                        <SliderField
                          label="Amount per year"
                          suffix="₹"
                          value={yearlyPrepayment}
                          min={0}
                          max={Math.min(loanAmount, 2000000)}
                          step={10000}
                          onChange={setYearlyPrepayment}
                          formatDisplay={(v) => v.toLocaleString('en-IN')}
                        />
                        {yearlyPrepayment > 0 && (
                          <p className="text-xs text-emerald-700 mt-2">
                            Saves {formatInr(prepaymentResult.interestSaved)} ·{' '}
                            {prepaymentResult.monthsSaved} months earlier
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Results */}
            <div className="p-6 sm:p-8 bg-gray-50/50 flex flex-col">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Monthly EMI
                  </p>
                  <motion.p
                    key={Math.round(emi)}
                    initial={{ opacity: 0.6 }}
                    animate={{ opacity: 1 }}
                    className="text-3xl sm:text-4xl font-bold text-gray-900 mt-1 tabular-nums"
                  >
                    {formatInr(emi)}
                  </motion.p>
                </div>
                <button
                  type="button"
                  onClick={copySummary}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </button>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white overflow-hidden mb-6">
                <SummaryLine label="Principal amount" value={formatInr(loanAmount)} />
                <SummaryLine label="Total interest" value={formatInr(totalInterest)} />
                <SummaryLine label="Total amount" value={formatInr(totalAmount)} highlight />
              </div>

              <div className="mt-auto flex flex-col sm:flex-row items-center gap-6">
                <div className="relative w-[160px] h-[160px] shrink-0">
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
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] text-gray-500 uppercase">Interest</span>
                    <span className="text-lg font-bold text-emerald-600">
                      {insights.interestShare.toFixed(0)}%
                    </span>
                  </div>
                </div>
                <div className="flex-1 space-y-2 text-sm w-full sm:w-auto">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-indigo-500 shrink-0" />
                    <span className="text-gray-600">Principal</span>
                    <span className="ml-auto font-medium text-gray-900">
                      {formatInrCompact(loanAmount)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
                    <span className="text-gray-600">Interest</span>
                    <span className="ml-auto font-medium text-gray-900">
                      {formatInrCompact(totalInterest)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Amortization */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-8 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-4 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">Amortization schedule</h2>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg border border-gray-200 p-0.5 bg-gray-50">
                {['yearly', 'monthly'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setScheduleView(mode)}
                    className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors ${
                      scheduleView === mode
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-500'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleExportExcel}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100"
              >
                <Download className="w-3.5 h-3.5" />
                Excel
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="sticky top-0 bg-gray-50 border-b border-gray-100">
                <tr className="text-xs text-gray-500 uppercase tracking-wide">
                  <th className="py-3 px-5 text-left font-medium">
                    {scheduleView === 'yearly' ? 'Year' : 'Month'}
                  </th>
                  <th className="py-3 px-4 text-right font-medium">Principal</th>
                  <th className="py-3 px-4 text-right font-medium">Interest</th>
                  <th className="py-3 px-4 text-right font-medium">Payment</th>
                  {showPrepayCol && (
                    <th className="py-3 px-4 text-right font-medium text-emerald-600">Prepay</th>
                  )}
                  <th className="py-3 px-5 text-right font-medium">Balance</th>
                </tr>
              </thead>
              <tbody key={scheduleView}>
                {scheduleRows.map((row) => (
                  <tr
                    key={`${scheduleView}-${row.period}`}
                    className="border-b border-gray-50 hover:bg-gray-50/80"
                  >
                    <td className="py-2.5 px-5 text-gray-900">{row.period}</td>
                    <td className="py-2.5 px-4 text-right text-gray-700">
                      {formatInr(row.principal)}
                    </td>
                    <td className="py-2.5 px-4 text-right text-gray-500">
                      {formatInr(row.interest)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-medium text-gray-900">
                      {formatInr(row.emi)}
                    </td>
                    {showPrepayCol && (
                      <td className="py-2.5 px-4 text-right text-emerald-600">
                        {row.prepayment ? formatInr(row.prepayment) : '—'}
                      </td>
                    )}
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
