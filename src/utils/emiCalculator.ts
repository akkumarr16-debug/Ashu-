export type TenureUnit = 'months' | 'years';

export interface RawLoanInput {
  principal: string;
  annualRate: string;
  tenure: string;
  tenureUnit: TenureUnit;
}

export interface ValidationErrors {
  principal?: string;
  annualRate?: string;
  tenure?: string;
}

export interface EMIResult {
  principal: number;
  annualRate: number;
  tenureMonths: number;
  monthlyRate: number;
  emi: number;
  totalRepayment: number;
  totalInterest: number;
  principalPercentage: number;
  interestPercentage: number;
  isZeroRate: boolean;
}

export interface RepaymentScheduleRow {
  period: number;
  label: string;
  openingBalance: number;
  payment: number;
  principalPaid: number;
  interestPaid: number;
  closingBalance: number;
}

export interface EMICalculationOutcome {
  isValid: boolean;
  errors: ValidationErrors;
  result: EMIResult | null;
  normalizedMonths: number | null;
}

export interface LoanPreset {
  id: string;
  label: string;
  principal: string;
  annualRate: string;
  tenure: string;
  tenureUnit: TenureUnit;
  note: string;
}

export const INPUT_LIMITS = {
  principal: { min: 1, max: 100_000_000 }, // ₹1 to ₹10,00,00,000 (₹10 Crore)
  annualRate: { min: 0, max: 50 }, // 0% to 50% p.a.
  tenureMonths: { min: 1, max: 480 }, // 1 month to 480 months (40 years)
} as const;

export const DEFAULT_LOAN_INPUT: RawLoanInput = {
  principal: '5,00,000',
  annualRate: '10',
  tenure: '5',
  tenureUnit: 'years',
};

export const LOAN_PRESETS: LoanPreset[] = [
  {
    id: 'illustrative',
    label: 'Standard Example',
    principal: '5,00,000',
    annualRate: '10',
    tenure: '5',
    tenureUnit: 'years',
    note: '₹5 Lakh · 10% p.a. · 5 years',
  },
  {
    id: 'home',
    label: 'Home Loan',
    principal: '45,00,000',
    annualRate: '8.75',
    tenure: '20',
    tenureUnit: 'years',
    note: '₹45 Lakh · 8.75% p.a. · 20 years',
  },
  {
    id: 'vehicle',
    label: 'Vehicle Loan',
    principal: '8,50,000',
    annualRate: '9.25',
    tenure: '60',
    tenureUnit: 'months',
    note: '₹8.5 Lakh · 9.25% p.a. · 60 months',
  },
  {
    id: 'personal',
    label: 'Personal Loan',
    principal: '3,00,000',
    annualRate: '12.5',
    tenure: '36',
    tenureUnit: 'months',
    note: '₹3 Lakh · 12.5% p.a. · 36 months',
  },
  {
    id: 'education',
    label: 'Education Loan',
    principal: '12,00,000',
    annualRate: '9.5',
    tenure: '7',
    tenureUnit: 'years',
    note: '₹12 Lakh · 9.5% p.a. · 7 years',
  },
];

const inrFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatINR(value: number): string {
  if (!Number.isFinite(value)) {
    return '₹0.00';
  }
  const normalized = Math.abs(value) < 0.005 ? 0 : value;
  const sign = normalized < 0 ? '-' : '';
  return `${sign}₹${inrFormatter.format(Math.abs(normalized))}`;
}

export function formatINRWhole(value: number): string {
  if (!Number.isFinite(value)) {
    return '₹0';
  }
  const normalized = Math.abs(value) < 0.5 ? 0 : value;
  const sign = normalized < 0 ? '-' : '';
  return `${sign}₹${inrWholeFormatter.format(Math.abs(normalized))}`;
}

export function formatIndianInputString(raw: string): string {
  const parsed = parseNumericInput(raw);
  if (parsed === null || !Number.isFinite(parsed) || parsed <= 0) {
    return raw;
  }
  if (Number.isInteger(parsed)) {
    return inrWholeFormatter.format(parsed);
  }
  return inrFormatter.format(parsed);
}

/**
 * Safely parses numeric text, stripping commas, whitespace, and INR/₹ prefixes
 * without ever evaluating strings as expressions.
 */
export function parseNumericInput(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/₹/g, '')
    .replace(/\bINR\b/gi, '')
    .replace(/,/g, '')
    .replace(/\s+/g, '');

  if (cleaned === '') {
    return null;
  }

  // Strict decimal number pattern (optional leading +/-, digits, optional decimal)
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(cleaned)) {
    return NaN;
  }

  const num = Number(cleaned);
  return Number.isFinite(num) ? num : NaN;
}

export function validateLoanInputs(input: RawLoanInput): {
  errors: ValidationErrors;
  parsed: { principal: number; annualRate: number; tenureMonths: number } | null;
  normalizedMonths: number | null;
} {
  const errors: ValidationErrors = {};

  // 1. Validate Principal
  const rawPrincipal = input.principal.trim();
  let validPrincipal: number | null = null;
  if (!rawPrincipal) {
    errors.principal = 'Enter a loan principal amount in INR.';
  } else {
    const p = parseNumericInput(rawPrincipal);
    if (p === null || Number.isNaN(p)) {
      errors.principal = 'Principal must be a valid numeric amount (e.g. 5,00,000).';
    } else if (p <= 0) {
      errors.principal = 'Loan principal must be greater than ₹0.';
    } else if (p < INPUT_LIMITS.principal.min || p > INPUT_LIMITS.principal.max) {
      errors.principal = `Accepted principal range is ${formatINRWhole(INPUT_LIMITS.principal.min)} to ${formatINRWhole(INPUT_LIMITS.principal.max)}.`;
    } else {
      validPrincipal = p;
    }
  }

  // 2. Validate Annual Interest Rate (0% is valid)
  const rawRate = input.annualRate.trim();
  let validRate: number | null = null;
  if (!rawRate) {
    errors.annualRate = 'Enter an annual interest rate (enter 0 for an interest-free loan).';
  } else {
    const r = parseNumericInput(rawRate);
    if (r === null || Number.isNaN(r)) {
      errors.annualRate = 'Interest rate must be a valid number (e.g. 10 or 8.75).';
    } else if (r < INPUT_LIMITS.annualRate.min) {
      errors.annualRate = 'Annual interest rate cannot be negative (0% is allowed).';
    } else if (r > INPUT_LIMITS.annualRate.max) {
      errors.annualRate = `Accepted annual rate range is ${INPUT_LIMITS.annualRate.min}% to ${INPUT_LIMITS.annualRate.max}%.`;
    } else {
      validRate = r;
    }
  }

  // 3. Validate Tenure & convert to whole months
  const rawTenure = input.tenure.trim();
  let validMonths: number | null = null;
  let normalizedMonths: number | null = null;

  if (!rawTenure) {
    errors.tenure = `Enter the loan tenure in ${input.tenureUnit}.`;
  } else {
    const t = parseNumericInput(rawTenure);
    if (t === null || Number.isNaN(t)) {
      errors.tenure = 'Loan tenure must be a valid numeric value.';
    } else if (t <= 0) {
      errors.tenure = 'Loan tenure must be greater than zero.';
    } else {
      const convertedMonths = input.tenureUnit === 'years' ? t * 12 : t;
      // Guard floating point precision for values like 2.5 years -> 30 months
      const roundedMonths = Math.round(convertedMonths * 1e6) / 1e6;
      if (!Number.isInteger(roundedMonths)) {
        errors.tenure =
          input.tenureUnit === 'years'
            ? 'Years must convert to a whole number of months (e.g. 1.5, 2, or 5 years).'
            : 'Tenure in months must be a whole number.';
      } else {
        normalizedMonths = roundedMonths;
        if (
          roundedMonths < INPUT_LIMITS.tenureMonths.min ||
          roundedMonths > INPUT_LIMITS.tenureMonths.max
        ) {
          errors.tenure =
            input.tenureUnit === 'years'
              ? `Accepted tenure is 1 month to 40 years (${INPUT_LIMITS.tenureMonths.max} months).`
              : `Accepted tenure is ${INPUT_LIMITS.tenureMonths.min} to ${INPUT_LIMITS.tenureMonths.max} months (40 years).`;
        } else {
          validMonths = roundedMonths;
        }
      }
    }
  }

  if (
    Object.keys(errors).length === 0 &&
    validPrincipal !== null &&
    validRate !== null &&
    validMonths !== null
  ) {
    return {
      errors,
      parsed: {
        principal: validPrincipal,
        annualRate: validRate,
        tenureMonths: validMonths,
      },
      normalizedMonths,
    };
  }

  return {
    errors,
    parsed: null,
    normalizedMonths,
  };
}

/**
 * Pure reducing-balance EMI calculation function.
 * Keeps full floating-point precision internally and guards against division by zero when annualRate === 0.
 */
export function calculateReducingBalanceEMI(
  principal: number,
  annualRate: number,
  tenureMonths: number
): EMIResult {
  const n = tenureMonths;
  const monthlyRate = annualRate / 12 / 100;
  const isZeroRate = annualRate === 0 || monthlyRate === 0;

  let emi: number;
  if (isZeroRate) {
    emi = principal / n;
  } else {
    const compoundFactor = Math.pow(1 + monthlyRate, n);
    emi = (principal * monthlyRate * compoundFactor) / (compoundFactor - 1);
  }

  const totalRepayment = emi * n;
  const totalInterest = Math.max(0, totalRepayment - principal);

  const principalPercentage =
    totalRepayment > 0 ? (principal / totalRepayment) * 100 : 100;
  const interestPercentage =
    totalRepayment > 0 ? (totalInterest / totalRepayment) * 100 : 0;

  if (!Number.isFinite(emi) || !Number.isFinite(totalRepayment) || !Number.isFinite(totalInterest)) {
    throw new Error('Calculation produced a non-finite result.');
  }

  return {
    principal,
    annualRate,
    tenureMonths: n,
    monthlyRate,
    emi,
    totalRepayment,
    totalInterest,
    principalPercentage,
    interestPercentage,
    isZeroRate,
  };
}

export function validateAndCalculateEMI(input: RawLoanInput): EMICalculationOutcome {
  const { errors, parsed, normalizedMonths } = validateLoanInputs(input);
  if (!parsed) {
    return {
      isValid: false,
      errors,
      result: null,
      normalizedMonths,
    };
  }

  try {
    const result = calculateReducingBalanceEMI(
      parsed.principal,
      parsed.annualRate,
      parsed.tenureMonths
    );
    return {
      isValid: true,
      errors: {},
      result,
      normalizedMonths,
    };
  } catch {
    return {
      isValid: false,
      errors: {
        principal: 'Inputs produced an out-of-bounds calculation. Please verify your values.',
      },
      result: null,
      normalizedMonths,
    };
  }
}

export function buildRepaymentSchedule(
  result: EMIResult,
  granularity: 'yearly' | 'monthly'
): RepaymentScheduleRow[] {
  const { principal, monthlyRate, emi, tenureMonths } = result;
  const monthlyRows: RepaymentScheduleRow[] = [];
  let balance = principal;

  for (let month = 1; month <= tenureMonths; month++) {
    const openingBalance = balance;
    const interestPaid = result.isZeroRate ? 0 : openingBalance * monthlyRate;
    const principalPaid = Math.min(openingBalance, emi - interestPaid);
    const payment = principalPaid + interestPaid;
    const closingBalance = Math.max(0, openingBalance - principalPaid);

    monthlyRows.push({
      period: month,
      label: `Month ${month}`,
      openingBalance,
      payment,
      principalPaid,
      interestPaid,
      closingBalance,
    });

    balance = closingBalance;
  }

  if (granularity === 'monthly') {
    return monthlyRows;
  }

  const yearlyRows: RepaymentScheduleRow[] = [];
  const totalYears = Math.ceil(tenureMonths / 12);

  for (let year = 1; year <= totalYears; year++) {
    const startIdx = (year - 1) * 12;
    const slice = monthlyRows.slice(startIdx, startIdx + 12);
    if (slice.length === 0) continue;

    const openingBalance = slice[0].openingBalance;
    const closingBalance = slice[slice.length - 1].closingBalance;
    const payment = slice.reduce((sum, row) => sum + row.payment, 0);
    const principalPaid = slice.reduce((sum, row) => sum + row.principalPaid, 0);
    const interestPaid = slice.reduce((sum, row) => sum + row.interestPaid, 0);

    yearlyRows.push({
      period: year,
      label:
        slice.length === 12
          ? `Year ${year}`
          : `Year ${year} (${slice.length} mo)`,
      openingBalance,
      payment,
      principalPaid,
      interestPaid,
      closingBalance,
    });
  }

  return yearlyRows;
}
