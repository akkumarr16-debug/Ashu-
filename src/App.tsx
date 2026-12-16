import React, { useRef } from 'react';
import { Header } from './components/Header';
import { CalculatorWorkspace } from './components/CalculatorWorkspace';
import { HowItWorksSection } from './components/HowItWorksSection';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { DisclaimerSection } from './components/DisclaimerSection';

export default function App() {
  const principalInputRef = useRef<HTMLInputElement | null>(null);

  const handleNavigateToCalculator = () => {
    const el = document.getElementById('calculator');
    el?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      principalInputRef.current?.focus();
    }, 150);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <a
        href="#calculator"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0F2744] focus:text-white focus:rounded-lg focus:text-sm focus:font-semibold"
      >
        Skip to calculator
      </a>

      <Header onNavigateToCalculator={handleNavigateToCalculator} />

      <main className="flex-1">
        <CalculatorWorkspace principalInputRef={principalInputRef} />
        <HowItWorksSection />
        <AboutSection />
        <ContactSection />
        <DisclaimerSection />
      </main>

      <footer className="bg-[#0F2744] text-slate-300 border-t border-[#1A365D]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm">
          <div>
            <span className="font-display font-semibold text-white">
              EMI Smart Calculator
            </span>
            <span className="mx-2 text-slate-400" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-300">
              Educational reducing-balance loan estimator (INR)
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#calculator" className="hover:text-white transition-colors">
              Calculator
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              Formula
            </a>
            <a href="#about" className="hover:text-white transition-colors">
              About
            </a>
            <a href="#disclaimer" className="hover:text-white transition-colors">
              Disclaimer
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
