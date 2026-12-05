import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, CheckCircle2, ArrowRight,
  Database, Cpu, ShieldCheck
} from 'lucide-react';

export const PricingPage: React.FC = () => {
  return (
    <div className="space-y-8 max-w-5xl mx-auto py-4">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
          <Sparkles className="w-3.5 h-3.5" />
          <span>100% FREE & UNLIMITED PLATFORM</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Zero Payments. Unlimited Power.
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          We believe high-fidelity data intelligence should be accessible to every student, research scholar, and entrepreneur without friction or paywalls.
        </p>
      </div>

      {/* Main Unlimited Pro Card */}
      <div className="rounded-3xl p-8 sm:p-10 bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700 text-white shadow-xl relative overflow-hidden">
        {/* Decorative backdrop */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-60 h-60 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
                Permanently Active Tier
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
                <span>Unlimited Pro Plan</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-xs font-black uppercase">
                  Active
                </span>
              </h2>
            </div>
            <div className="text-right">
              <div className="text-4xl font-black text-white">₹0</div>
              <div className="text-xs text-blue-200 font-semibold">Free Forever • No Payment Needed</div>
            </div>
          </div>

          <p className="text-sm text-blue-100 max-w-2xl leading-relaxed">
            All limits and subscription gates have been removed. You have unrestricted access to 500MB datasets, Gemini 1.5 Pro deep statistical reasoning, automated data cleaning, and instant publication-grade PDF reporting.
          </p>

          {/* Feature list */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-4 border-t border-white/15">
            <div className="flex items-start gap-2.5 text-xs text-blue-50">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
              <span><b>500MB Uploads:</b> CSV, Excel (.xlsx, .xls), JSON</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-blue-50">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
              <span><b>Gemini AI Engine:</b> Unlimited smart insights & Q&A</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-blue-50">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
              <span><b>Interactive Visuals:</b> Dynamic 2D/3D charts</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-blue-50">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
              <span><b>Zero Retention:</b> In-memory processing & privacy</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-blue-50">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
              <span><b>Executive Reports:</b> One-click PDF generation</span>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-blue-50">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
              <span><b>Zero Barriers:</b> No login, no cards, no paywalls</span>
            </div>
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-4">
            <Link
              to="/app/upload"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-blue-600 hover:bg-blue-50 font-bold text-xs shadow-lg shadow-black/10 transition-all hover:scale-[1.02]"
            >
              <span>Start Direct Analysis Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/app/analyses"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all"
            >
              <span>View My Analyses</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Trust & Guarantee Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Unlimited Datasets</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Upload and analyze as many CSV or Excel files as you need without monthly quotas, file count caps, or hidden charges.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Full Gemini Intelligence</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Unrestricted access to the DataLens AI copilot for conversational queries, business summaries, and anomaly detection.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Zero Privacy Compromise</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            All data analyses strictly follow our zero-retention architecture. Your raw files are never retained or trained on.
          </p>
        </div>
      </div>
    </div>
  );
};
