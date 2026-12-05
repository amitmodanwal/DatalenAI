import React from 'react';
import {
  TrendingUp, ArrowUpRight, UploadCloud, FileSpreadsheet,
  CheckCircle2, Sparkles, AlertCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface OrionGeneralStatsProps {
  onUploadClick?: () => void;
  datasetName?: string;
  totalRecords?: number;
  qualityScore?: number;
}

export const OrionGeneralStats: React.FC<OrionGeneralStatsProps> = ({
  onUploadClick,
  datasetName = 'Global Analytics Stream',
  totalRecords = 7541390,
  qualityScore = 98.4
}) => {
  const breakdownData = [
    { name: 'Finance', count: 524, total: 1542, color: 'bg-indigo-500' },
    { name: 'Travel', count: 311, total: 1228, color: 'bg-blue-500' },
    { name: 'Presentation', count: 306, total: 1281, color: 'bg-cyan-500' },
    { name: 'Startup', count: 289, total: 988, color: 'bg-emerald-500' },
    { name: 'Development', count: 276, total: 944, color: 'bg-violet-500' },
    { name: 'Design', count: 272, total: 897, color: 'bg-pink-500' },
    { name: 'Product', count: 255, total: 843, color: 'bg-amber-500' },
    { name: 'Research', count: 184, total: 768, color: 'bg-purple-500' },
    { name: 'Other', count: 143, total: 565, color: 'bg-slate-400' },
  ];

  return (
    <div className="w-full flex flex-col gap-6 select-none">
      {/* General statistics Header Block matching ORION */}
      <div className="rounded-3xl bg-[#F4F6FC] dark:bg-slate-950 p-6 border border-slate-200/80 dark:border-slate-800 shadow-[0_10px_35px_rgba(20,25,45,0.05)]">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
              General statistics
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
              Total system load &bull; All figures are normal
            </p>
          </div>
        </div>

        {/* Buttons: Details & Upload matching ORION reference */}
        <div className="flex items-center gap-2.5 mt-5">
          <Link
            to="/app"
            className="flex-1 py-2 text-center rounded-full bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all hover:scale-[1.02]"
          >
            Details
          </Link>
          <Link
            to="/app/upload"
            className="flex-1 py-2 text-center rounded-full bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 shadow-sm transition-all hover:scale-[1.02]"
          >
            Upload
          </Link>
        </div>

        {/* Giant Stat headline: $55,431 */}
        <div className="mt-6 pt-5 border-t border-slate-200/70 dark:border-slate-800">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
            All figures are normal
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              $55,431
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +18%
            </span>
          </div>
        </div>

        {/* Donut progress card: 32% Total earning $43,833 */}
        <div className="mt-5 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="relative w-12 h-12 rounded-full border-4 border-indigo-500 border-r-slate-200 dark:border-r-slate-800 flex items-center justify-center font-black text-xs text-indigo-600 dark:text-indigo-400 shrink-0">
            32%
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-slate-400 font-semibold block uppercase">Total earning</span>
            <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
              $43,833
            </p>
            <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
              <TrendingUp className="w-2.5 h-2.5" /> +18% vs last year
            </span>
          </div>
        </div>

        {/* Glowing Gradient Card with Neon Wave Curves matching top-left screen */}
        <div className="relative mt-5 p-5 rounded-2xl bg-gradient-to-tr from-indigo-900 via-indigo-700 to-purple-800 text-white shadow-xl shadow-indigo-500/20 overflow-hidden">
          <div className="relative z-10">
            <span className="text-[10px] text-indigo-200 uppercase font-bold tracking-wider block">
              Active Yield Pulse
            </span>
            <p className="text-xl font-black mt-0.5">$12,875</p>
            <span className="text-[10px] text-emerald-300 font-medium block mt-0.5">
              Compared to $37,810 last year
            </span>

            {/* Glowing neon wave SVG */}
            <svg className="w-full h-12 mt-3" viewBox="0 0 200 50">
              <defs>
                <linearGradient id="neonWave" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#06B6D4" />
                  <stop offset="50%" stopColor="#A855F7" />
                  <stop offset="100%" stopColor="#EC4899" />
                </linearGradient>
              </defs>
              <path
                d="M 0 35 C 30 10, 60 45, 90 20 C 120 5, 150 40, 200 15"
                fill="none"
                stroke="url(#neonWave)"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>

            <div className="flex items-center justify-between text-[10px] text-indigo-200 mt-2 font-medium">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" /> Sales
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-pink-400 inline-block" /> Product
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> Visits
              </span>
            </div>
          </div>
        </div>

        {/* Quantity of data Breakdown Table matching ORION */}
        <div className="mt-6 pt-5 border-t border-slate-200/70 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Quantity of data
            </span>
            <span className="text-[10px] text-slate-400 font-medium">Active / Total</span>
          </div>

          <div className="space-y-2">
            {breakdownData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs py-1">
                <div className="flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${item.color}`} />
                  <span className="font-semibold text-slate-700 dark:text-slate-300 text-[11px]">
                    {item.name}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px]">
                  <span className="text-slate-800 dark:text-slate-200 font-bold">{item.count}</span>
                  <span className="text-slate-400 w-10 text-right">{item.total.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
