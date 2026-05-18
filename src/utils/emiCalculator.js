/**
 * EMI calculations — standard reducing-balance formula.
 * EMI = [P × R × (1+R)^N] / [(1+R)^(N-1)] where R is monthly rate, N is months.
 */

export function calculateEmi(principal, annualRatePercent, tenureMonths) {
  const p = Number(principal) || 0;
  const months = Math.max(0, Math.floor(Number(tenureMonths) || 0));
  const rate = Number(annualRatePercent) || 0;

  if (p <= 0 || months <= 0) {
    return { emi: 0, totalInterest: 0, totalAmount: p };
  }

  const monthlyRate = rate / 12 / 100;

  if (monthlyRate === 0) {
    const emi = p / months;
    return { emi, totalInterest: 0, totalAmount: p };
  }

  const factor = (1 + monthlyRate) ** months;
  const emi = (p * monthlyRate * factor) / (factor - 1);
  const totalAmount = emi * months;
  const totalInterest = Math.max(0, totalAmount - p);

  return { emi, totalInterest, totalAmount };
}

export function buildMonthlyAmortization(principal, annualRatePercent, tenureMonths, emi) {
  const p = Number(principal) || 0;
  const months = Math.max(0, Math.floor(Number(tenureMonths) || 0));
  const monthlyRate = (Number(annualRatePercent) || 0) / 12 / 100;

  if (p <= 0 || months <= 0) return [];

  const rows = [];
  let balance = p;

  for (let month = 1; month <= months; month += 1) {
    if (balance <= 0) break;
    const interest = monthlyRate === 0 ? 0 : balance * monthlyRate;
    const payment = Math.min(emi, balance + interest);
    const principalPaid = Math.min(balance, Math.max(0, payment - interest));
    balance = Math.max(0, balance - principalPaid);

    rows.push({
      period: month,
      emi: payment,
      principal: principalPaid,
      interest,
      balance,
      prepayment: 0,
    });
  }

  return rows;
}

/**
 * Amortization with optional yearly prepayment (reduces tenure, same EMI).
 */
export function buildMonthlyAmortizationWithPrepayment(
  principal,
  annualRatePercent,
  tenureMonths,
  emi,
  { yearlyPrepayment = 0 } = {},
) {
  const p = Number(principal) || 0;
  const maxMonths = Math.max(0, Math.floor(Number(tenureMonths) || 0));
  const monthlyRate = (Number(annualRatePercent) || 0) / 12 / 100;
  const yearlyExtra = Math.max(0, Number(yearlyPrepayment) || 0);

  if (p <= 0 || maxMonths <= 0) return { rows: [], monthsSaved: 0, interestSaved: 0 };

  const baseline = buildMonthlyAmortization(p, annualRatePercent, maxMonths, emi);
  const baselineInterest = baseline.reduce((s, r) => s + r.interest, 0);

  const rows = [];
  let balance = p;
  let month = 0;

  while (balance > 0.5 && month < maxMonths * 2) {
    month += 1;
    const interest = monthlyRate === 0 ? 0 : balance * monthlyRate;
    const payment = Math.min(emi, balance + interest);
    let principalPaid = Math.min(balance, Math.max(0, payment - interest));
    balance = Math.max(0, balance - principalPaid);

    let prepayment = 0;
    if (yearlyExtra > 0 && month % 12 === 0 && balance > 0) {
      prepayment = Math.min(balance, yearlyExtra);
      balance = Math.max(0, balance - prepayment);
    }

    rows.push({
      period: month,
      emi: payment,
      principal: principalPaid,
      interest,
      balance,
      prepayment,
    });

    if (balance <= 0.5) break;
  }

  const actualInterest = rows.reduce((s, r) => s + r.interest, 0);
  const monthsSaved = Math.max(0, maxMonths - rows.length);

  return {
    rows,
    monthsSaved,
    interestSaved: Math.max(0, baselineInterest - actualInterest),
    actualTenureMonths: rows.length,
  };
}

export function buildYearlyAmortization(monthlyRows) {
  if (!monthlyRows.length) return [];

  const yearly = [];
  for (let i = 0; i < monthlyRows.length; i += 12) {
    const chunk = monthlyRows.slice(i, i + 12);
    const year = Math.floor(i / 12) + 1;
    yearly.push({
      period: year,
      emi: chunk.reduce((s, r) => s + r.emi, 0),
      principal: chunk.reduce((s, r) => s + r.principal, 0),
      interest: chunk.reduce((s, r) => s + r.interest, 0),
      prepayment: chunk.reduce((s, r) => s + (r.prepayment || 0), 0),
      balance: chunk[chunk.length - 1]?.balance ?? 0,
    });
  }

  return yearly;
}

export function getEmiInsights(loanAmount, totalInterest, totalAmount, emi) {
  const principal = Number(loanAmount) || 0;
  const interest = Number(totalInterest) || 0;
  const total = Number(totalAmount) || 0;
  const interestShare = total > 0 ? (interest / total) * 100 : 0;
  const principalShare = total > 0 ? (principal / total) * 100 : 0;
  const interestToPrincipalRatio = principal > 0 ? interest / principal : 0;

  return {
    interestShare,
    principalShare,
    interestToPrincipalRatio,
    emiToPrincipalRatio: principal > 0 ? emi / principal : 0,
  };
}

export function getAffordabilityStatus(emi, monthlyIncome) {
  const income = Number(monthlyIncome) || 0;
  if (income <= 0) return { ratio: null, status: 'unknown', label: 'Enter income to check' };

  const ratio = (emi / income) * 100;
  if (ratio <= 35) {
    return { ratio, status: 'good', label: 'Comfortable — lenders often prefer under 40%' };
  }
  if (ratio <= 50) {
    return { ratio, status: 'moderate', label: 'Moderate — consider a longer tenure or smaller loan' };
  }
  return { ratio, status: 'high', label: 'High — may affect loan approval; reduce EMI if possible' };
}

export function compareTenureScenario(principal, annualRatePercent, currentYears, reduceYears) {
  const newYears = Math.max(1, currentYears - reduceYears);
  if (newYears >= currentYears) return null;

  const current = calculateEmi(principal, annualRatePercent, currentYears * 12);
  const shorter = calculateEmi(principal, annualRatePercent, newYears * 12);

  return {
    newYears,
    currentEmi: current.emi,
    newEmi: shorter.emi,
    emiIncrease: Math.max(0, shorter.emi - current.emi),
    interestSaved: Math.max(0, current.totalInterest - shorter.totalInterest),
  };
}

export function formatInr(value, { decimals = 0 } = {}) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '₹0';
  return `₹${n.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatInrCompact(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '₹0';
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return formatInr(n);
}

export function parseInrInput(raw) {
  const cleaned = String(raw ?? '').replace(/[^\d.]/g, '');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export const LOAN_PRESETS = [
  { id: 'home', label: 'Home Loan', amount: 5000000, rate: 8.5, years: 20 },
  { id: 'car', label: 'Car Loan', amount: 800000, rate: 9.5, years: 5 },
  { id: 'personal', label: 'Personal Loan', amount: 500000, rate: 12.5, years: 3 },
  { id: 'education', label: 'Education Loan', amount: 1500000, rate: 9.0, years: 7 },
];

export const QUICK_AMOUNTS = [
  { label: '₹5L', value: 500000 },
  { label: '₹10L', value: 1000000 },
  { label: '₹25L', value: 2500000 },
  { label: '₹50L', value: 5000000 },
  { label: '₹1Cr', value: 10000000 },
];
