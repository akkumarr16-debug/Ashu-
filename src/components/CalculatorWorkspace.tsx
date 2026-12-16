import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Calculator,
  ChevronDown,
  ChevronUp,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  buildRepaymentSchedule,
  DEFAULT_LOAN_INPUT,
  formatIndianInputString,
  formatINR,
  INPUT_LIMITS,
  LOAN_PRESETS,
  LoanPreset,
  RawLoanInput,
  TenureUnit,
  validateAndCalculateEMI,
} from '../utils/emiCalculator';
import { PrincipalInterestChart } from './PrincipalInterestChart';

interface CalculatorWorkspaceProps {
  principalInputRef?: React.RefObject<HTMLInputElement | null>;
}

export const CalculatorWorkspace: React.FC<CalculatorWorkspaceProps> = ({
  principalInputRef,
}) => {
  const internalPrincipalRef = useRef<HTMLInputElement | null>(null);
  const resolvedPrincipalRef = principalInputRef ?? internalPrincipalRef;
  const rateInputRef = useRef<HTMLInputElement | null>(null);
  const tenureInputRef = useRef<HTMLInputElement | null>(null);

  const [inputs, setInputs] = useState<RawLoanInput>(DEFAULT_LOAN_INPUT);
  const [activePresetId, setActivePresetId] = useState<string>('illustrative');
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [showSchedule, setShowSchedule] = useState<boolean>(false);
  const [scheduleGranularity, setScheduleGranularity] = useState<'yearly' | 'monthly'>('yearly');

  const outcome = useMemo(() => validateAndCalculateEMI(inputs), [inputs]);

  const scheduleRows = useMemo(() => {
    if (!showSchedule || !outcome.isValid || !outcome.result) {
      return [];
    }
    return buildRepaymentSchedule(outcome.result, scheduleGranularity);
  }, [showSchedule, outcome, scheduleGranularity]);

  const handleFieldChange = (field: keyof RawLoanInput, value: string) => {
    setHasInteracted(true);
    setActivePresetId('');
    setInputs((prev) => ({ ...prev, [field]: value }));
  };

  const handleTenureUnitChange = (unit: TenureUnit) => {
    setHasInteracted(true);
    setActivePresetId('');
    setInputs((prev) => ({ ...prev, tenureUnit: unit }));
  };

  const handlePrincipalBlur = () => {
    const formatted = formatIndianInputString(inputs.principal);
    if (formatted !== inputs.principal) {
      setInputs((prev) => ({ ...prev, principal: formatted }));
    }
  };

  const handleSelectPreset = (preset: LoanPreset) => {
    setActivePresetId(preset.id);
    setHasInteracted(false);
    setInputs({
      principal: preset.principal,
      annualRate: preset.annualRate,
      tenure: preset.tenure,
      tenureUnit: preset.tenureUnit,
    });
  };

  const handleCalculateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasInteracted(true);

    if (!outcome.isValid) {
      if (outcome.errors.principal) {
        resolvedPrincipalRef.current?.focus();
      } else if (outcome.errors.annualRate) {
        rateInputRef.current?.focus();
      } else if (outcome.errors.tenure) {
        tenureInputRef.current?.focus();
      }
    }
  };

  const handleReset = () => {
    setInputs(DEFAULT_LOAN_INPUT);
    setActivePresetId('illustrative');
    setHasInteracted(false);
  };

  const showPrincipalError = Boolean(outcome.errors.principal);
  const showRateError = Boolean(outcome.errors.annualRate);
  const showTenureError = Boolean(outcome.errors.tenure);

  const errorList = [
    outcome.errors.principal,
    outcome.errors.annualRate,
    outcome.errors.tenure,
  ].filter(Boolean) as string[];

  return (
    <section id="calculator" className="pt-8 pb-14 sm:pt-12 sm:pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Intro Header */}
        <div className="max-w-3xl mb-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F2744] text-balance">
            Estimate your monthly loan repayment in seconds
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Enter your loan principal in Indian Rupees, annual interest rate, and repayment tenure
            to view your estimated monthly instalment (EMI), total interest payable, and principal
            breakdown using the standard reducing-balance method.
          </p>
        </div>

        {/* Scenario Presets Bar */}
        <div className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <span className="text-xs font-medium text-slate-500">
              Quick loan scenarios (or enter custom values below)
            </span>
          </div>
          <div
            className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 border border-slate-200 rounded-xl"
            role="group"
            aria-label="Sample loan presets"
          >
            {LOAN_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  title={preset.note}
                  className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isActive
                      ? 'bg-[#0F2744] text-white'
                      : 'text-slate-700 hover:text-[#0F2744] hover:bg-white/70'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Two-Column Calculator Workspace (Stacked on mobile: form first, results below) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Column: Calculator Input Form */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <form onSubmit={handleCalculateSubmit} noValidate className="space-y-6">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F2744]">
                  Loan Details
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  All calculations run locally in your browser.
                </p>
              </div>

              {/* Field 1: Loan Amount (INR) */}
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="loan-principal"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Loan amount (₹)
                  </label>
                  <span className="text-xs text-slate-500 tabular-nums">
                    ₹1 – ₹10,00,00,000
                  </span>
                </div>
                <div className="relative">
                  <span
                    className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 font-mono text-sm pointer-events-none"
                    aria-hidden="true"
                  >
                    ₹
                  </span>
                  <input
                    ref={resolvedPrincipalRef}
                    id="loan-principal"
                    name="principal"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={inputs.principal}
                    onChange={(e) => handleFieldChange('principal', e.target.value)}
                    onBlur={handlePrincipalBlur}
                    placeholder="e.g. 5,00,000"
                    aria-invalid={showPrincipalError}
                    aria-describedby={
                      showPrincipalError ? 'principal-error' : 'principal-help'
                    }
                    className={`w-full pl-8 pr-4 py-2.5 text-base font-mono tabular-nums rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      showPrincipalError
                        ? 'border-red-600 focus:border-red-600 focus:ring-red-200'
                        : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100'
                    }`}
                  />
                </div>
                {showPrincipalError ? (
                  <p
                    id="principal-error"
                    role="alert"
                    className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{outcome.errors.principal}</span>
                  </p>
                ) : (
                  <p id="principal-help" className="mt-1.5 text-xs text-slate-500">
                    Enter the total amount you plan to borrow in INR.
                  </p>
                )}
              </div>

              {/* Field 2: Annual Interest Rate (%) */}
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="annual-rate"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Annual interest rate (%)
                  </label>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {INPUT_LIMITS.annualRate.min}% – {INPUT_LIMITS.annualRate.max}% p.a.
                  </span>
                </div>
                <div className="relative">
                  <input
                    ref={rateInputRef}
                    id="annual-rate"
                    name="annualRate"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={inputs.annualRate}
                    onChange={(e) => handleFieldChange('annualRate', e.target.value)}
                    placeholder="e.g. 10.00"
                    aria-invalid={showRateError}
                    aria-describedby={showRateError ? 'rate-error' : 'rate-help'}
                    className={`w-full pl-3.5 pr-10 py-2.5 text-base font-mono tabular-nums rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      showRateError
                        ? 'border-red-600 focus:border-red-600 focus:ring-red-200'
                        : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100'
                    }`}
                  />
                  <span
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 font-mono text-sm pointer-events-none"
                    aria-hidden="true"
                  >
                    %
                  </span>
                </div>
                {showRateError ? (
                  <p
                    id="rate-error"
                    role="alert"
                    className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{outcome.errors.annualRate}</span>
                  </p>
                ) : (
                  <p id="rate-help" className="mt-1.5 text-xs text-slate-500">
                    Nominal annual rate. Enter 0 for an interest-free loan.
                  </p>
                )}
              </div>

              {/* Field 3: Loan Tenure + Months/Years selector */}
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="loan-tenure"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Loan tenure
                  </label>
                  <span className="text-xs text-slate-500 tabular-nums">
                    1 – 480 months (40 years)
                  </span>
                </div>
                <div className="grid grid-cols-12 gap-2.5">
                  <div className="col-span-7">
                    <input
                      ref={tenureInputRef}
                      id="loan-tenure"
                      name="tenure"
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={inputs.tenure}
                      onChange={(e) => handleFieldChange('tenure', e.target.value)}
                      placeholder={inputs.tenureUnit === 'years' ? 'e.g. 5' : 'e.g. 60'}
                      aria-invalid={showTenureError}
                      aria-describedby={showTenureError ? 'tenure-error' : 'tenure-help'}
                      className={`w-full px-3.5 py-2.5 text-base font-mono tabular-nums rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                        showTenureError
                          ? 'border-red-600 focus:border-red-600 focus:ring-red-200'
                          : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100'
                      }`}
                    />
                  </div>
                  <div className="col-span-5">
                    <label htmlFor="tenure-unit" className="sr-only">
                      Tenure unit
                    </label>
                    <select
                      id="tenure-unit"
                      name="tenureUnit"
                      value={inputs.tenureUnit}
                      onChange={(e) =>
                        handleTenureUnitChange(e.target.value as TenureUnit)
                      }
                      className="w-full h-full px-3 py-2.5 text-sm font-medium rounded-lg border border-slate-300 bg-slate-50 text-slate-900 cursor-pointer focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    >
                      <option value="years">Years</option>
                      <option value="months">Months</option>
                    </select>
                  </div>
                </div>
                {showTenureError ? (
                  <p
                    id="tenure-error"
                    role="alert"
                    className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{outcome.errors.tenure}</span>
                  </p>
                ) : (
                  <p id="tenure-help" className="mt-1.5 text-xs text-slate-500 tabular-nums">
                    {outcome.normalizedMonths !== null
                      ? `Equivalent to ${outcome.normalizedMonths} monthly ${
                          outcome.normalizedMonths === 1 ? 'instalment' : 'instalments'
                        }.`
                      : 'Enter duration in months or years.'}
                  </p>
                )}
              </div>

              {/* Action Buttons: Calculate & Reset */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <Calculator className="w-4 h-4" aria-hidden="true" />
                  <span>Calculate</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </form>

            {/* Quick status note when user changed values */}
            <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between gap-2">
              <span>Method: Fixed-rate reducing balance</span>
              {hasInteracted && outcome.isValid && (
                <span className="text-blue-700 font-medium">Updated live</span>
              )}
            </div>
          </div>

          {/* Right Column: Result Summary & Breakdown Chart */}
          <div
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
            aria-live="polite"
          >
            {/* Navy Primary Estimate Banner */}
            <div className="bg-[#0F2744] text-white px-6 py-6 sm:px-8 sm:py-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xs font-medium tracking-wide text-blue-200">
                  Your Estimate
                </span>
                {outcome.isValid && outcome.result && (
                  <span className="text-xs text-blue-200 tabular-nums">
                    {outcome.result.annualRate.toFixed(2)}% p.a. · {outcome.result.tenureMonths}{' '}
                    months
                  </span>
                )}
              </div>

              {outcome.isValid && outcome.result ? (
                <div className="mt-2">
                  <div className="font-mono text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight tabular-nums text-white">
                    {formatINR(outcome.result.emi)}
                  </div>
                  <div className="mt-1.5 text-sm text-blue-100">
                    Estimated Monthly EMI
                    {outcome.result.isZeroRate && (
                      <span className="ml-2 text-blue-200">
                        (0% interest — principal divided equally)
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-2">
                  <div className="font-display text-2xl sm:text-3xl font-bold text-white">
                    Awaiting valid inputs
                  </div>
                  <p className="mt-1.5 text-sm text-blue-100">
                    Correct the highlighted fields to calculate your monthly EMI and repayment
                    totals.
                  </p>
                </div>
              )}
            </div>

            {/* Body of Result Panel */}
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
              {outcome.isValid && outcome.result ? (
                <>
                  {/* Key Repayment Totals */}
                  <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6">
                    <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                      <dt className="text-xs font-medium text-slate-500">
                        Total Repayment
                      </dt>
                      <dd className="mt-1 font-mono text-lg font-bold text-[#0F2744] tabular-nums">
                        {formatINR(outcome.result.totalRepayment)}
                      </dd>
                    </div>
                    <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                      <dt className="text-xs font-medium text-slate-500">
                        Principal Borrowed
                      </dt>
                      <dd className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
                        {formatINR(outcome.result.principal)}
                      </dd>
                    </div>
                    <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                      <dt className="text-xs font-medium text-slate-500">
                        Total Interest
                      </dt>
                      <dd className="mt-1 font-mono text-lg font-bold text-blue-700 tabular-nums">
                        {formatINR(outcome.result.totalInterest)}
                      </dd>
                    </div>
                  </dl>

                  {/* Breakdown Chart */}
                  <PrincipalInterestChart result={outcome.result} />
                </>
              ) : (
                <div className="py-6 flex flex-col justify-center">
                  <div className="p-4 rounded-lg border border-red-200 bg-red-50/70 text-red-900">
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      <AlertCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
                      <span>Unable to calculate with current inputs</span>
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-sm text-red-800 list-disc pl-5">
                      {errorList.map((err, idx) => (
                        <li key={idx}>{err}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="mt-4 text-xs text-slate-500">
                    Stale estimates are cleared automatically whenever any input is incomplete or
                    out of range.
                  </p>
                </div>
              )}

              {/* Toggle for Optional Repayment Summary Table */}
              {outcome.isValid && outcome.result && (
                <div className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setShowSchedule((prev) => !prev)}
                    aria-expanded={showSchedule}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                  >
                    <span>
                      {showSchedule ? 'Hide repayment summary' : 'View repayment summary'}
                    </span>
                    {showSchedule ? (
                      <ChevronUp className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                  <span className="text-xs text-slate-500">
                    Calculated at full precision, rounded to 2 decimal places
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Optional Repayment Schedule Table (PRD 5.1) */}
        {showSchedule && outcome.isValid && outcome.result && (
          <div className="mt-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-bold text-[#0F2744]">
                  Illustrative Repayment Schedule
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Shows how each payment reduces the outstanding principal balance over{' '}
                  {outcome.result.tenureMonths} months.
                </p>
              </div>
              <div
                className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
                role="group"
                aria-label="Schedule view granularity"
              >
                <button
                  type="button"
                  onClick={() => setScheduleGranularity('yearly')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    scheduleGranularity === 'yearly'
                      ? 'bg-white text-[#0F2744] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Yearly Summary
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleGranularity('monthly')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    scheduleGranularity === 'monthly'
                      ? 'bg-white text-[#0F2744] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Month-by-Month
                </button>
              </div>
            </div>

            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 sticky top-0 border-b border-slate-200">
                  <tr className="text-xs font-semibold text-slate-600">
                    <th scope="col" className="py-3 px-4 whitespace-nowrap">
                      Period
                    </th>
                    <th scope="col" className="py-3 px-4 text-right whitespace-nowrap">
                      Opening Balance
                    </th>
                    <th scope="col" className="py-3 px-4 text-right whitespace-nowrap">
                      Principal Paid
                    </th>
                    <th scope="col" className="py-3 px-4 text-right whitespace-nowrap">
                      Interest Paid
                    </th>
                    <th scope="col" className="py-3 px-4 text-right whitespace-nowrap">
                      Total Payment
                    </th>
                    <th scope="col" className="py-3 px-4 text-right whitespace-nowrap">
                      Closing Balance
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {scheduleRows.map((row) => (
                    <tr key={row.period} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-4 font-medium text-slate-800 whitespace-nowrap">
                        {row.label}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-slate-600 tabular-nums whitespace-nowrap">
                        {formatINR(row.openingBalance)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-[#0F2744] font-medium tabular-nums whitespace-nowrap">
                        {formatINR(row.principalPaid)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-blue-700 tabular-nums whitespace-nowrap">
                        {formatINR(row.interestPaid)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-slate-900 font-medium tabular-nums whitespace-nowrap">
                        {formatINR(row.payment)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-slate-700 tabular-nums whitespace-nowrap">
                        {formatINR(row.closingBalance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Prominent Estimate & Exclusions Notice directly near results (FR-11 & PRD 15) */}
        <div className="mt-6 p-4 sm:p-5 rounded-xl bg-white border border-slate-200 flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            <span className="font-semibold text-slate-900">Estimate notice & exclusions: </span>
            Figures displayed are illustrative educational estimates for a fixed-rate reducing-balance
            loan with regular monthly instalments. This calculation excludes processing fees, GST/taxes,
            loan insurance, prepayment charges, late penalties, and lender-specific rounding or
            day-count conventions.
          </div>
        </div>
      </div>
    </section>
  );
};
