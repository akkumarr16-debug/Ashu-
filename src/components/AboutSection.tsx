import React from 'react';

const USER_GROUPS = [
  {
    group: 'Salaried employees',
    useCase: 'Estimate monthly commitments before taking a personal loan.',
  },
  {
    group: 'Home buyers',
    useCase: 'Compare long-tenure housing loan EMIs and total interest costs.',
  },
  {
    group: 'Vehicle buyers',
    useCase: 'Plan car or two-wheeler loan instalments across 1 to 7 years.',
  },
  {
    group: 'Students & families',
    useCase: 'Budget education-loan repayments clearly before borrowing.',
  },
  {
    group: 'Small business owners',
    useCase: 'Understand indicative monthly cash-flow impact for business loans.',
  },
];

export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="py-14 sm:py-16 bg-slate-50 border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F2744]">
              About EMI Smart Calculator
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Loan advertisements often highlight a headline amount or interest rate without
              showing the true monthly outflow or cumulative interest cost. EMI Smart Calculator
              turns three core loan inputs into a transparent repayment breakdown in Indian Rupees.
            </p>
            <div className="mt-6 p-5 rounded-xl bg-white border border-slate-200">
              <h3 className="font-display text-sm font-bold text-[#0F2744]">
                What this tool does — and does not do
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                This utility focuses on clarity, speed, accessibility, and transparent math. It
                does not check credit scores, submit loan applications, connect to bank accounts,
                or guarantee interest rates offered by any financial institution.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 flex flex-wrap items-center gap-2">
                <span>Prepared by Ashu Kumar</span>
                <span aria-hidden="true">·</span>
                <span>PRD v1.0 (16 December 2026)</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h3 className="font-display text-base font-bold text-[#0F2744]">
                Designed for everyday Indian borrowing decisions
              </h3>
            </div>
            <div className="divide-y divide-slate-200">
              {USER_GROUPS.map((item) => (
                <div
                  key={item.group}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-6"
                >
                  <div className="font-semibold text-sm text-[#0F2744] shrink-0">
                    {item.group}
                  </div>
                  <div className="text-sm text-slate-600 sm:text-right">{item.useCase}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
