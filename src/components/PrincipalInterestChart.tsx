import React, { useState } from 'react';
import { EMIResult, formatINR } from '../utils/emiCalculator';

interface PrincipalInterestChartProps {
  result: EMIResult;
}

export const PrincipalInterestChart: React.FC<PrincipalInterestChartProps> = ({
  result,
}) => {
  const [hoveredSegment, setHoveredSegment] = useState<'principal' | 'interest' | null>(null);

  const radius = 62;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  const principalRatio = result.totalRepayment > 0 ? result.principal / result.totalRepayment : 1;
  const interestRatio = result.totalRepayment > 0 ? result.totalInterest / result.totalRepayment : 0;

  const principalArc = circumference * principalRatio;
  const interestArc = circumference * interestRatio;

  const activeLabel =
    hoveredSegment === 'interest'
      ? {
          title: 'Total Interest',
          amount: formatINR(result.totalInterest),
          pct: `${result.interestPercentage.toFixed(1)}%`,
        }
      : {
          title: 'Principal',
          amount: formatINR(result.principal),
          pct: `${result.principalPercentage.toFixed(1)}%`,
        };

  return (
    <div className="pt-5 border-t border-slate-200">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h3 className="font-display text-sm font-semibold text-[#0F2744]">
          Principal vs. Interest Breakdown
        </h3>
        <span className="text-xs text-slate-500 tabular-nums">
          {result.tenureMonths} monthly instalments
        </span>
      </div>

      {/* Accessible linear stacked bar */}
      <div
        className="w-full h-3 rounded-full overflow-hidden bg-slate-100 flex mb-5"
        role="img"
        aria-label={`Principal is ${result.principalPercentage.toFixed(1)}% and total interest is ${result.interestPercentage.toFixed(1)}% of total repayment.`}
      >
        <div
          className="h-full bg-[#0F2744] transition-all duration-200"
          style={{ width: `${Math.max(0, Math.min(100, result.principalPercentage))}%` }}
        />
        {result.interestPercentage > 0 && (
          <div
            className="h-full bg-blue-600 transition-all duration-200"
            style={{ width: `${Math.max(0, Math.min(100, result.interestPercentage))}%` }}
          />
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Donut SVG */}
        <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
          <svg
            viewBox="0 0 160 160"
            className="w-full h-full -rotate-90"
            aria-hidden="true"
          >
            {/* Base track */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth={strokeWidth}
            />
            {/* Principal segment */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="#0F2744"
              strokeWidth={hoveredSegment === 'principal' ? strokeWidth + 3 : strokeWidth}
              strokeDasharray={`${principalArc} ${circumference}`}
              strokeDashoffset={0}
              className="transition-all duration-200 cursor-pointer"
              onMouseEnter={() => setHoveredSegment('principal')}
              onMouseLeave={() => setHoveredSegment(null)}
            />
            {/* Interest segment */}
            {interestArc > 0.01 && (
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="#2563EB"
                strokeWidth={hoveredSegment === 'interest' ? strokeWidth + 3 : strokeWidth}
                strokeDasharray={`${interestArc} ${circumference}`}
                strokeDashoffset={-principalArc}
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredSegment('interest')}
                onMouseLeave={() => setHoveredSegment(null)}
              />
            )}
          </svg>

          {/* Center readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 pointer-events-none">
            <span className="text-[11px] font-medium text-slate-500 leading-tight">
              {activeLabel.title}
            </span>
            <span className="font-mono text-base font-bold text-[#0F2744] tabular-nums mt-0.5">
              {activeLabel.pct}
            </span>
          </div>
        </div>

        {/* Legend & exact split */}
        <div className="flex-1 w-full space-y-3">
          <div
            onMouseEnter={() => setHoveredSegment('principal')}
            onMouseLeave={() => setHoveredSegment(null)}
            className={`flex items-center justify-between gap-4 p-3 rounded-lg border transition-colors ${
              hoveredSegment === 'principal'
                ? 'border-[#0F2744]/30 bg-slate-50'
                : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-3 h-3 rounded-sm bg-[#0F2744] shrink-0"
                aria-hidden="true"
              />
              <div>
                <div className="text-sm font-medium text-slate-900">Principal Amount</div>
                <div className="text-xs text-slate-500 tabular-nums">
                  {result.principalPercentage.toFixed(1)}% of total repayment
                </div>
              </div>
            </div>
            <div className="font-mono text-sm font-semibold text-[#0F2744] tabular-nums shrink-0">
              {formatINR(result.principal)}
            </div>
          </div>

          <div
            onMouseEnter={() => setHoveredSegment('interest')}
            onMouseLeave={() => setHoveredSegment(null)}
            className={`flex items-center justify-between gap-4 p-3 rounded-lg border transition-colors ${
              hoveredSegment === 'interest'
                ? 'border-blue-600/40 bg-blue-50/40'
                : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-3 h-3 rounded-sm bg-blue-600 shrink-0"
                aria-hidden="true"
              />
              <div>
                <div className="text-sm font-medium text-slate-900">Total Interest</div>
                <div className="text-xs text-slate-500 tabular-nums">
                  {result.interestPercentage.toFixed(1)}% of total repayment
                </div>
              </div>
            </div>
            <div className="font-mono text-sm font-semibold text-blue-700 tabular-nums shrink-0">
              {formatINR(result.totalInterest)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
