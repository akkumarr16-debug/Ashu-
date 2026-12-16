import React from 'react';

export const HowItWorksSection: React.FC = () => {
  return (
    <section
      id="how-it-works"
      className="py-14 sm:py-16 bg-white border-t border-slate-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F2744]">
            How EMI calculation works
          </h2>
          <p className="mt-2.5 text-base text-slate-600 leading-relaxed">
            An Equated Monthly Instalment (EMI) is a fixed monthly payment that combines both
            principal repayment and interest on the remaining outstanding loan balance.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Formula and Special Case */}
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200">
              <h3 className="font-display text-base font-bold text-[#0F2744]">
                Standard Reducing-Balance Formula
              </h3>
              <div className="mt-3 p-4 rounded-lg bg-white border border-slate-200 font-mono text-sm sm:text-base text-[#0F2744] overflow-x-auto">
                EMI = P × r × (1 + r)<sup>n</sup> ÷ [(1 + r)<sup>n</sup> − 1]
              </div>
              <dl className="mt-4 space-y-2 text-sm text-slate-700">
                <div className="flex gap-2">
                  <dt className="font-mono font-semibold text-[#0F2744] shrink-0">P =</dt>
                  <dd>Principal loan amount borrowed in INR.</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="font-mono font-semibold text-[#0F2744] shrink-0">r =</dt>
                  <dd>Monthly interest rate as a decimal (annual interest rate ÷ 12 ÷ 100).</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="font-mono font-semibold text-[#0F2744] shrink-0">n =</dt>
                  <dd>Total number of monthly instalments (years × 12, or months directly).</dd>
                </div>
              </dl>

              <div className="mt-5 pt-4 border-t border-slate-200 text-sm text-slate-700">
                <span className="font-semibold text-[#0F2744]">Zero-interest loans (0%): </span>
                When the annual interest rate is 0%, the calculator divides the principal evenly
                across all monthly instalments (<span className="font-mono">EMI = P ÷ n</span>) and
                reports ₹0.00 in total interest.
              </div>
            </div>

            {/* Key Assumptions */}
            <div className="p-6 rounded-xl bg-white border border-slate-200">
              <h3 className="font-display text-base font-bold text-[#0F2744]">
                Calculation Assumptions
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 list-disc pl-5 leading-relaxed">
                <li>Interest rate is entered as an annual nominal percentage rate.</li>
                <li>The interest rate remains fixed throughout the illustrative loan tenure.</li>
                <li>Repayments are assumed to occur monthly at regular intervals.</li>
                <li>
                  Intermediate math uses full floating-point precision, and displayed currency
                  figures are rounded to two decimal places.
                </li>
              </ul>
            </div>
          </div>

          {/* Worked Example Card */}
          <div className="lg:col-span-5 p-6 rounded-xl bg-white border border-slate-200">
            <h3 className="font-display text-base font-bold text-[#0F2744]">
              Worked Verification Example
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Sample output for a ₹5,00,000 loan at 10.00% p.a. over 5 years:
            </p>

            <table className="w-full mt-4 text-sm border-collapse">
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <th scope="row" className="py-2.5 text-left font-medium text-slate-600">
                    Principal (P)
                  </th>
                  <td className="py-2.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    ₹5,00,000.00
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 text-left font-medium text-slate-600">
                    Annual interest rate
                  </th>
                  <td className="py-2.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    10.00%
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 text-left font-medium text-slate-600">
                    Tenure (n)
                  </th>
                  <td className="py-2.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    60 months (5 years)
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 text-left font-medium text-[#0F2744]">
                    Estimated monthly EMI
                  </th>
                  <td className="py-2.5 text-right font-mono font-bold text-[#0F2744] tabular-nums">
                    ₹10,623.52
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 text-left font-medium text-slate-600">
                    Estimated total repayment
                  </th>
                  <td className="py-2.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    ₹6,37,411.34
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 text-left font-medium text-blue-700">
                    Estimated total interest
                  </th>
                  <td className="py-2.5 text-right font-mono font-semibold text-blue-700 tabular-nums">
                    ₹1,37,411.34
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="mt-5 pt-4 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
              Derived totals: <span className="font-mono text-slate-700">Total repayment = EMI × n</span> and{' '}
              <span className="font-mono text-slate-700">Total interest = Total repayment − P</span>.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
