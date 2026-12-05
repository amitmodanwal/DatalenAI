import React from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ShieldCheck, Target, Users, Landmark, Award, BookOpen, Sparkles, Layers, DollarSign, Calendar } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#070B14] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold">
            <Target className="w-3.5 h-3.5 text-blue-600" />
            <span>Product Vision & Architecture</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Why DataLens AI Exists
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300 font-normal leading-relaxed">
            "Intelligence when you need it. Not a byte left behind."
          </p>
        </div>

        {/* The Problem & Solution Cards (from Presentation PDF) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
            <span className="text-xs font-bold text-red-500 uppercase tracking-wider">Problem 01</span>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Too Many Tools</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Spreadsheets, Jupyter notebooks, visualization software and AI assistants often sit in disconnected silos, requiring messy context switches.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
            <span className="text-xs font-bold text-amber-500 uppercase tracking-wider">Problem 02</span>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Too Much Setup</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Sign-ins, environment dependencies, broken pip packages and subscription hurdles drastically slow down early exploratory data analysis.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
            <span className="text-xs font-bold text-blue-500 uppercase tracking-wider">Problem 03</span>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Steep Learning Curve</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Non-technical scholars and business owners struggle to clean data, uncover correlations and explain statistical results in plain language.
            </p>
          </div>
        </div>

        {/* The Solution Banner */}
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-blue-900 to-indigo-950 text-white shadow-xl relative overflow-hidden">
          <div className="max-w-3xl space-y-4 relative z-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Making Data Analysis Accessible to Everyone
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              DataLens bridges the gap between raw datasets and meaningful understanding through four pillars:
              <b> Natural-Language Interaction</b>, <b>Context-Aware Interpretations</b>, <b>Interactive Guided Workspace</b>, and <b>Actionable Executive Reporting</b>.
            </p>
          </div>
        </div>

        {/* Privacy By Design Philosophy */}
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Privacy by Design Philosophy</h3>
              <p className="text-xs text-slate-500">"Data should be processed for analysis, not collected for storage."</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-2">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">Process</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">Data is parsed purely for the active analysis lifecycle.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">Minimise</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">Zero-retention philosophy prevents unwanted long-term data sprawl.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">Explain</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">Only computed descriptive statistics are sent to LLMs, never raw records.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">Verify</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">Instant user-controlled deletion via "Clear Session Now" button.</p>
            </div>
          </div>
        </div>

        {/* Academic References */}
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            <h4 className="font-bold text-base text-slate-900 dark:text-white">Selected Academic References</h4>
          </div>
          <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 list-disc pl-5">
            <li>NIST, "NIST Privacy Framework: A Tool for Improving Privacy through Enterprise Risk Management, Version 1.0," 2020.</li>
            <li>W. McKinney, "Python for Data Analysis: Data Wrangling with pandas, NumPy, and Jupyter," 3rd ed., O'Reilly Media, 2022.</li>
            <li>C. R. Harris et al., "Array programming with NumPy," <i>Nature</i>, vol. 585, pp. 357–362, Sep. 2020.</li>
            <li>F. Pedregosa et al., "Scikit-learn: Machine Learning in Python," <i>J. Mach. Learn. Res.</i>, vol. 12, 2011.</li>
          </ul>
        </div>
      </main>

      <Footer />
    </div>
  );
};
