import React, { useState } from 'react';
import {
  TrendingUp, Layers, Plus, Minus, Crosshair, Database, Users,
  Globe, Heart, Crown, Sliders, RefreshCw
} from 'lucide-react';

interface OrionVisualizerProps {
  datasetName?: string;
  totalRecords?: number;
}

export const OrionVisualizer: React.FC<OrionVisualizerProps> = ({
  datasetName = 'Global Analytics Stream',
  totalRecords = 7541390
}) => {
  const [timeframe, setTimeframe] = useState<'1W' | '1M' | '3M' | '1Y' | 'ALL'>('3M');
  const [activeMode, setActiveMode] = useState<'flow' | 'nodes' | 'geo'>('flow');
  const [activeNode, setActiveNode] = useState<string>('finance');

  const multiplier = timeframe === '1W' ? 0.3 : timeframe === '1M' ? 0.7 : timeframe === '3M' ? 1.0 : timeframe === '1Y' ? 2.5 : 5.8;

  return (
    <div className="w-full rounded-3xl bg-[#F4F6FC] dark:bg-slate-950 p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-[0_8px_30px_rgba(20,25,45,0.05)] select-none transition-all">
      {/* Top Header: Title, Mode Toggles & Timeframe Pills matching ORION */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/60 dark:border-slate-800/80">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Live Visualisation
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Data visualisation
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex items-center bg-white dark:bg-slate-900 p-0.5 rounded-full border border-slate-200 dark:border-slate-800 shadow-sm text-xs font-semibold">
            <button
              onClick={() => setActiveMode('flow')}
              className={`px-3 py-1 rounded-full transition-all ${
                activeMode === 'flow'
                  ? 'bg-blue-600 text-white shadow-sm font-bold'
                  : 'text-slate-500 hover:text-blue-600'
              }`}
            >
              Data Flow
            </button>
            <button
              onClick={() => setActiveMode('nodes')}
              className={`px-3 py-1 rounded-full transition-all ${
                activeMode === 'nodes'
                  ? 'bg-blue-600 text-white shadow-sm font-bold'
                  : 'text-slate-500 hover:text-blue-600'
              }`}
            >
              Node Graph
            </button>
            <button
              onClick={() => setActiveMode('geo')}
              className={`px-3 py-1 rounded-full transition-all ${
                activeMode === 'geo'
                  ? 'bg-blue-600 text-white shadow-sm font-bold'
                  : 'text-slate-500 hover:text-blue-600'
              }`}
            >
              Geo Cluster
            </button>
          </div>

          {/* Timeframe Pills matching ORION 1W 1M 3M 1Y ALL */}
          <div className="flex items-center bg-white dark:bg-slate-900 p-0.5 rounded-full border border-slate-200 dark:border-slate-800 shadow-sm text-[11px] font-semibold">
            {(['1W', '1M', '3M', '1Y', 'ALL'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTimeframe(t)}
                className={`px-2 py-0.5 rounded-full transition-all ${
                  timeframe === t
                    ? 'bg-indigo-600 text-white shadow-sm font-bold'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="relative mt-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 overflow-hidden shadow-inner">
        {/* Subtle grid pattern background */}
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#4338ca 1px, transparent 1px)`,
            backgroundSize: '20px 20px',
          }}
        />

        {/* ---------------- MODE 1: DATA FLOW RIBBON (PROPORTIONAL SVG) ---------------- */}
        {activeMode === 'flow' && (
          <div className="w-full p-2 sm:p-4">
            <svg
              viewBox="0 0 760 270"
              className="w-full h-auto select-none"
              style={{ maxHeight: '310px' }}
            >
              <defs>
                {/* Ribbon Gradient: Cyan to Pink */}
                <linearGradient id="ribbon1" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.85" />
                  <stop offset="45%" stopColor="#8B5CF6" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#EC4899" stopOpacity="0.9" />
                </linearGradient>

                {/* Ribbon Gradient: Cyan to Violet */}
                <linearGradient id="ribbon2" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.85" />
                  <stop offset="40%" stopColor="#6366F1" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#A855F7" stopOpacity="0.85" />
                </linearGradient>

                {/* Ribbon Gradient: Cyan to Rose */}
                <linearGradient id="ribbon3" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.8" />
                  <stop offset="50%" stopColor="#EC4899" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.85" />
                </linearGradient>

                {/* Sub-branch gradient */}
                <linearGradient id="ribbonSub" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#EC4899" stopOpacity="0.75" />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity="0.8" />
                </linearGradient>

                {/* Card Background Gradients */}
                <linearGradient id="salesGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FDF2F8" />
                  <stop offset="100%" stopColor="#FCE7F3" />
                </linearGradient>
                <linearGradient id="investGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F5F3FF" />
                  <stop offset="100%" stopColor="#EDE9FE" />
                </linearGradient>
                <linearGradient id="startupGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFF1F2" />
                  <stop offset="100%" stopColor="#FFE4E6" />
                </linearGradient>

                <filter id="softGlow" x="-10%" y="-10%" width="120%" height="120%">
                  <feGaussianBlur stdDeviation="2" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* FLOW RIBBONS: Column 1 to Column 2 */}
              {/* Ribbon 1: Finance to Sales */}
              <path
                d="M 165 110 C 225 110, 235 50, 295 50 L 295 72 C 235 72, 225 124, 165 124 Z"
                fill="url(#ribbon1)"
                filter="url(#softGlow)"
                className="opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
              />

              {/* Ribbon 2: Finance to Investments */}
              <path
                d="M 165 124 C 225 124, 235 120, 295 120 L 295 146 C 235 146, 225 140, 165 140 Z"
                fill="url(#ribbon2)"
                filter="url(#softGlow)"
                className="opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
              />

              {/* Ribbon 3: Finance to Startup */}
              <path
                d="M 165 140 C 225 140, 235 200, 295 200 L 295 222 C 235 222, 225 154, 165 154 Z"
                fill="url(#ribbon3)"
                filter="url(#softGlow)"
                className="opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
              />

              {/* FLOW RIBBONS: Column 2 to Column 3 */}
              <path
                d="M 445 52 C 500 52, 510 38, 565 38 L 565 52 C 510 52, 500 66, 445 66 Z"
                fill="url(#ribbonSub)"
                className="opacity-75"
              />
              <path
                d="M 445 128 C 500 128, 510 115, 565 115 L 565 130 C 510 130, 500 144, 445 144 Z"
                fill="url(#ribbonSub)"
                className="opacity-75"
              />
              <path
                d="M 445 205 C 500 205, 510 190, 565 190 L 565 204 C 510 204, 500 219, 445 219 Z"
                fill="url(#ribbonSub)"
                className="opacity-75"
              />

              {/* ---------------- COLUMN 1: ROOT NODE (FINANCE) ---------------- */}
              <g transform="translate(15, 95)" className="cursor-pointer" onClick={() => setActiveNode('finance')}>
                <rect width="150" height="74" rx="16" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
                <rect x="12" y="14" width="24" height="24" rx="6" fill="#EFF6FF" />
                {/* Database icon symbol */}
                <path d="M 19 22 C 19 20, 29 20, 29 22 C 29 24, 19 24, 19 22 Z M 19 25 C 19 27, 29 27, 29 25 M 19 28 C 19 30, 29 30, 29 28" fill="none" stroke="#2563EB" strokeWidth="1.5" />
                <text x="44" y="27" fill="#0F172A" fontSize="12" fontWeight="800" fontFamily="sans-serif">Finance</text>
                <text x="44" y="38" fill="#64748B" fontSize="9" fontFamily="sans-serif">Central Engine</text>
                <path d="M 14 54 L 18 50 L 22 53 L 26 48" fill="none" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />
                <text x="32" y="53" fill="#10B981" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">increased by 205%</text>
              </g>

              {/* ---------------- COLUMN 2: INTERMEDIARY CARDS ---------------- */}
              {/* Sales Card */}
              <g transform="translate(295, 25)" className="cursor-pointer">
                <rect width="150" height="60" rx="14" fill="url(#salesGrad)" stroke="#FBCFE8" strokeWidth="1" />
                <text x="12" y="18" fill="#DB2777" fontSize="9" fontWeight="800" letterSpacing="0.5" fontFamily="sans-serif">SALES</text>
                <text x="110" y="18" fill="#BE185D" fontSize="8" fontWeight="700" fontFamily="sans-serif">+2% YoY</text>
                <text x="12" y="38" fill="#0F172A" fontSize="15" fontWeight="900" fontFamily="sans-serif">${Math.round(13430 * multiplier).toLocaleString()}</text>
                <text x="12" y="50" fill="#64748B" fontSize="8" fontFamily="sans-serif">10% more than last year</text>
              </g>

              {/* Investments Card */}
              <g transform="translate(295, 100)" className="cursor-pointer">
                <rect width="150" height="60" rx="14" fill="url(#investGrad)" stroke="#DDD6FE" strokeWidth="1" />
                <text x="12" y="18" fill="#7C3AED" fontSize="9" fontWeight="800" letterSpacing="0.5" fontFamily="sans-serif">INVESTMENTS</text>
                <text x="110" y="18" fill="#6D28D9" fontSize="8" fontWeight="700" fontFamily="sans-serif">+8% YoY</text>
                <text x="12" y="38" fill="#0F172A" fontSize="15" fontWeight="900" fontFamily="sans-serif">${Math.round(78655 * multiplier).toLocaleString()}</text>
                <text x="12" y="50" fill="#64748B" fontSize="8" fontFamily="sans-serif">Active portfolio yield</text>
              </g>

              {/* Startup Card */}
              <g transform="translate(295, 175)" className="cursor-pointer">
                <rect width="150" height="60" rx="14" fill="url(#startupGrad)" stroke="#FECDD3" strokeWidth="1" />
                <text x="12" y="18" fill="#E11D48" fontSize="9" fontWeight="800" letterSpacing="0.5" fontFamily="sans-serif">STARTUP</text>
                <text x="105" y="18" fill="#BE123C" fontSize="8" fontWeight="700" fontFamily="sans-serif">+12% YoY</text>
                <text x="12" y="38" fill="#0F172A" fontSize="15" fontWeight="900" fontFamily="sans-serif">${Math.round(23987 * multiplier).toLocaleString()}</text>
                <text x="12" y="50" fill="#64748B" fontSize="8" fontFamily="sans-serif">Seed allocation</text>
              </g>

              {/* ---------------- COLUMN 3: TERMINAL BRANCHES ---------------- */}
              {/* Main projects */}
              <g transform="translate(565, 16)">
                <rect width="145" height="48" rx="12" fill="#4F46E5" />
                <text x="12" y="16" fill="#C7D2FE" fontSize="8" fontWeight="700" letterSpacing="0.5" fontFamily="sans-serif">MAIN PROJECTS</text>
                <text x="12" y="34" fill="#FFFFFF" fontSize="13" fontWeight="900" fontFamily="sans-serif">${Math.round(5873 * multiplier).toLocaleString()}</text>
                <text x="12" y="44" fill="#A5B4FC" fontSize="7.5" fontFamily="sans-serif">2% more than last year</text>
              </g>

              {/* Development */}
              <g transform="translate(565, 93)">
                <rect width="145" height="48" rx="12" fill="#2563EB" />
                <text x="12" y="16" fill="#BFDBFE" fontSize="8" fontWeight="700" letterSpacing="0.5" fontFamily="sans-serif">DEVELOPMENT</text>
                <text x="12" y="34" fill="#FFFFFF" fontSize="13" fontWeight="900" fontFamily="sans-serif">${Math.round(12989 * multiplier).toLocaleString()}</text>
                <text x="12" y="44" fill="#93C5FD" fontSize="7.5" fontFamily="sans-serif">Deployment pipeline</text>
              </g>

              {/* Outsourcing */}
              <g transform="translate(565, 170)">
                <rect width="145" height="48" rx="12" fill="#7E22CE" />
                <text x="12" y="16" fill="#E9D5FF" fontSize="8" fontWeight="700" letterSpacing="0.5" fontFamily="sans-serif">OUTSOURCING</text>
                <text x="12" y="34" fill="#FFFFFF" fontSize="13" fontWeight="900" fontFamily="sans-serif">${Math.round(650 * multiplier).toLocaleString()}</text>
                <text x="12" y="44" fill="#D8B4FE" fontSize="7.5" fontFamily="sans-serif">12% more than last year</text>
              </g>

              {/* Floating Right Control Pill */}
              <g transform="translate(720, 90)">
                <rect width="26" height="85" rx="13" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" filter="url(#softGlow)" />
                <text x="13" y="24" fill="#64748B" fontSize="12" fontWeight="700" textAnchor="middle">+</text>
                <text x="13" y="46" fill="#64748B" fontSize="14" fontWeight="700" textAnchor="middle">-</text>
                <circle cx="13" cy="65" r="4" fill="none" stroke="#64748B" strokeWidth="1.5" />
              </g>
            </svg>
          </div>
        )}

        {/* ---------------- MODE 2: CONNECTED NODE GRAPH ---------------- */}
        {activeMode === 'nodes' && (
          <div className="w-full p-2 sm:p-4">
            <svg
              viewBox="0 0 760 270"
              className="w-full h-auto select-none"
              style={{ maxHeight: '310px' }}
            >
              <defs>
                <linearGradient id="nodeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8B5CF6" />
                  <stop offset="100%" stopColor="#3B82F6" />
                </linearGradient>
              </defs>

              {/* Connecting Lines */}
              <line x1="120" y1="130" x2="260" y2="70" stroke="#8B5CF6" strokeWidth="2.5" strokeDasharray="4 2" />
              <line x1="260" y1="70" x2="420" y2="90" stroke="#6366F1" strokeWidth="2.5" />
              <line x1="420" y1="90" x2="580" y2="70" stroke="#8B5CF6" strokeWidth="2.5" />
              <line x1="260" y1="70" x2="310" y2="180" stroke="#3B82F6" strokeWidth="2.5" />
              <line x1="310" y1="180" x2="490" y2="190" stroke="#EC4899" strokeWidth="2.5" strokeDasharray="4 2" />
              <line x1="490" y1="190" x2="620" y2="160" stroke="#8B5CF6" strokeWidth="2.5" />
              <line x1="420" y1="90" x2="490" y2="190" stroke="#06B6D4" strokeWidth="2.5" />

              {/* Node 1: Crown */}
              <g transform="translate(120, 130)" className="cursor-pointer">
                <circle r="26" fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="2.5" />
                <circle r="32" fill="none" stroke="#A78BFA" strokeWidth="1" strokeDasharray="2 2" className="animate-spin" />
                <text x="0" y="5" fill="#7C3AED" fontSize="16" textAnchor="middle">👑</text>
                <rect x="-35" y="32" width="70" height="18" rx="9" fill="#FFFFFF" stroke="#E2E8F0" />
                <text x="0" y="44" fill="#475569" fontSize="8" fontWeight="700" textAnchor="middle">Lead Node</text>
              </g>

              {/* Node 2: Central Hub */}
              <g transform="translate(260, 70)" className="cursor-pointer">
                <circle r="30" fill="url(#nodeGrad)" />
                <circle r="18" fill="none" stroke="#FFFFFF" strokeWidth="2" />
                <circle cx="0" cy="0" r="4" fill="#FFFFFF" />
                <rect x="-42" y="36" width="84" height="20" rx="10" fill="#4F46E5" />
                <text x="0" y="49" fill="#FFFFFF" fontSize="9" fontWeight="800" textAnchor="middle">$55,431</text>
              </g>

              {/* Node 3: Sliders */}
              <g transform="translate(420, 90)" className="cursor-pointer">
                <circle r="24" fill="#FFFFFF" stroke="#3B82F6" strokeWidth="2.5" />
                <text x="0" y="5" fill="#2563EB" fontSize="14" textAnchor="middle">⚡</text>
              </g>

              {/* Node 4: Heart */}
              <g transform="translate(580, 70)" className="cursor-pointer">
                <circle r="26" fill="#FFFFFF" stroke="#EC4899" strokeWidth="2.5" />
                <text x="0" y="6" fill="#DB2777" fontSize="15" textAnchor="middle">❤️</text>
                <rect x="-38" y="32" width="76" height="18" rx="9" fill="#FFFFFF" stroke="#E2E8F0" />
                <text x="0" y="44" fill="#475569" fontSize="8" fontWeight="700" textAnchor="middle">Sentiment 94%</text>
              </g>

              {/* Node 5: Sync */}
              <g transform="translate(310, 180)" className="cursor-pointer">
                <circle r="22" fill="#FFFFFF" stroke="#10B981" strokeWidth="2.5" />
                <text x="0" y="5" fill="#059669" fontSize="13" textAnchor="middle">🔄</text>
              </g>

              {/* Node 6: Users */}
              <g transform="translate(490, 190)" className="cursor-pointer">
                <circle r="26" fill="#FFFFFF" stroke="#6366F1" strokeWidth="2.5" />
                <text x="0" y="5" fill="#4F46E5" fontSize="14" textAnchor="middle">👥</text>
                <rect x="-35" y="32" width="70" height="18" rx="9" fill="#FFFFFF" stroke="#E2E8F0" />
                <text x="0" y="44" fill="#475569" fontSize="8" fontWeight="700" textAnchor="middle">Active 546</text>
              </g>
            </svg>
          </div>
        )}

        {/* ---------------- MODE 3: GEO CLUSTER DISTRIBUTION MAP ---------------- */}
        {activeMode === 'geo' && (
          <div className="w-full p-2 sm:p-4">
            <svg
              viewBox="0 0 760 270"
              className="w-full h-auto select-none"
              style={{ maxHeight: '310px' }}
            >
              {/* Chicago Pin */}
              <g transform="translate(170, 75)">
                <rect x="-45" y="-14" width="90" height="28" rx="8" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.5" />
                <text x="0" y="-1" fill="#2563EB" fontSize="8" fontWeight="800" textAnchor="middle">Chicago</text>
                <text x="0" y="9" fill="#0F172A" fontSize="9" fontWeight="900" textAnchor="middle">$98,320,300</text>
              </g>

              {/* Berlin Pin */}
              <g transform="translate(380, 60)">
                <rect x="-45" y="-14" width="90" height="28" rx="8" fill="#FFFFFF" stroke="#6EE7B7" strokeWidth="1.5" />
                <text x="0" y="-1" fill="#059669" fontSize="8" fontWeight="800" textAnchor="middle">Berlin</text>
                <text x="0" y="9" fill="#0F172A" fontSize="9" fontWeight="900" textAnchor="middle">76,541,106</text>
              </g>

              {/* Shanghai Pin */}
              <g transform="translate(580, 90)">
                <rect x="-50" y="-14" width="100" height="28" rx="8" fill="#FFFFFF" stroke="#C084FC" strokeWidth="1.5" />
                <text x="0" y="-1" fill="#7E22CE" fontSize="8" fontWeight="800" textAnchor="middle">Shanghai</text>
                <text x="0" y="9" fill="#0F172A" fontSize="9" fontWeight="900" textAnchor="middle">239,570,110</text>
              </g>

              {/* Manaus Pin */}
              <g transform="translate(240, 180)">
                <rect x="-45" y="-14" width="90" height="28" rx="8" fill="#FFFFFF" stroke="#FCD34D" strokeWidth="1.5" />
                <text x="0" y="-1" fill="#D97706" fontSize="8" fontWeight="800" textAnchor="middle">Manaus</text>
                <text x="0" y="9" fill="#0F172A" fontSize="9" fontWeight="900" textAnchor="middle">12,320,300</text>
              </g>

              {/* Giza Pin */}
              <g transform="translate(410, 135)">
                <rect x="-45" y="-14" width="90" height="28" rx="8" fill="#FFFFFF" stroke="#FDA4AF" strokeWidth="1.5" />
                <text x="0" y="-1" fill="#E11D48" fontSize="8" fontWeight="800" textAnchor="middle">Giza</text>
                <text x="0" y="9" fill="#0F172A" fontSize="9" fontWeight="900" textAnchor="middle">10,547,980</text>
              </g>

              {/* Queensland Pin */}
              <g transform="translate(620, 200)">
                <rect x="-45" y="-14" width="90" height="28" rx="8" fill="#FFFFFF" stroke="#67E8F9" strokeWidth="1.5" />
                <text x="0" y="-1" fill="#0891B2" fontSize="8" fontWeight="800" textAnchor="middle">Queensland</text>
                <text x="0" y="9" fill="#0F172A" fontSize="9" fontWeight="900" textAnchor="middle">6,097,321</text>
              </g>
            </svg>
          </div>
        )}

        {/* Bottom Metric Indicators matching ORION: 204 | 65,540 | 324 */}
        <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 px-4 py-2.5 grid grid-cols-3 gap-2 text-center">
          <div>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
              Trend Goods
            </span>
            <p className="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-0.5">
              {Math.round(204 * multiplier)}
            </p>
          </div>
          <div>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
              Shopping Views
            </span>
            <p className="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-0.5">
              {Math.round(65540 * multiplier).toLocaleString()}
            </p>
          </div>
          <div>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
              Store Dynamics
            </span>
            <p className="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-0.5">
              {Math.round(324 * multiplier)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
