import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const DisclaimerSection: React.FC = () => {
  return (
    <section
      id="disclaimer"
      className="py-12 sm:py-14 bg-slate-50 border-t border-slate-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-xl bg-white border border-slate-200">
            <div className="flex items-center gap-2 text-[#0F2744]">
              <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-base font-bold">
                Privacy & Data Handling
              </h2>
            </div>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              EMI Smart Calculator does not require user accounts, login credentials, or personal
              identity information. All principal amounts, interest rates, and tenures you enter
              are processed directly inside your browser and are not stored or transmitted to
              external third parties.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-white border border-slate-200">
            <h2 className="font-display text-base font-bold text-[#0F2744]">
              Financial Disclaimer
            </h2>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              The calculator provides an educational estimate only. It is not a loan offer,
              approval, quote, or financial advice. Actual EMI and total cost may vary based on
              lender terms, processing fees, taxes, insurance, payment dates, rounding conventions,
              and interest rate changes.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
