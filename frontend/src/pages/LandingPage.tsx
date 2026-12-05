import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { OrionVisualizer } from '../components/OrionVisualizer';
import {
  Sparkles, ArrowRight, ShieldCheck, BarChart3, Database,
  FileCheck, Cpu, ChevronDown, Check, Zap, Lock, RefreshCw,
  TrendingUp, Download, Eye, Layers, School, Search, HelpCircle
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';

export const LandingPage: React.FC = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'audit' | 'charts' | 'ai' | 'report'>('audit');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Smooth scroll listener for navbar anchor links
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  }, [location.hash]);

  // Mock sample visualizer data for hero
  const heroChartData = [
    { name: 'Jan', revenue: 4200, users: 2400 },
    { name: 'Feb', revenue: 5800, users: 3100 },
    { name: 'Mar', revenue: 8400, users: 4900 },
    { name: 'Apr', revenue: 7600, users: 4300 },
    { name: 'May', revenue: 11200, users: 6800 },
    { name: 'Jun', revenue: 14500, users: 8900 },
  ];

  const faqs = [
    {
      q: "What is DataLens AI?",
      a: "DataLens AI is a modern, privacy-first analytics platform tailored for college students, research scholars, and small businesses. It automatically audits data quality, calculates comprehensive statistics, generates dynamic interactive visualizations, translates complex patterns into plain-English AI insights using Gemini, and compiles publication-ready PDF reports."
    },
    {
      q: "Which file formats are supported?",
      a: "DataLens AI supports CSV, Excel (.xlsx, .xls), and JSON files up to 500MB. All file parsing and type detection happen securely and directly on the backend."
    },
    {
      q: "How does AI analysis work?",
      a: "DataLens AI computes accurate descriptive statistics, frequency tables, and correlation matrices locally using Pandas and NumPy. It then transmits these statistical summaries and schema metadata to Google Gemini to interpret findings into natural language summaries, trends, and recommendations. Your raw sensitive data rows are never unnecessarily transmitted."
    },
    {
      q: "Is DataLens free to use?",
      a: "Yes! DataLens AI is 100% Free and Unlimited for all students, researchers, scholars, and small businesses. There are no subscriptions, no payment gateways, and no login required—you can start analyzing directly."
    },
    {
      q: "What is included in the Student plan?",
      a: "The Student Plan (₹99/month) includes 25 dataset analyses per month, unrestricted Gemini AI insight reports, interactive dataset-aware AI chat assistant, executive PDF report downloads, and advanced data cleaning imputation tools."
    },
    {
      q: "Can I download professional reports?",
      a: "Yes! DataLens generates publication-quality PDF reports with custom branding, data health matrices, statistical summary tables, key findings, and methodological limitations suitable for college submissions, research theses, and stakeholder presentations."
    },
    {
      q: "Is my uploaded data stored permanently?",
      a: "No! DataLens is engineered around a zero-retention philosophy. We offer ephemeral in-memory processing where datasets are purged upon session completion or by clicking the one-touch 'Clear Session Now' button. 'Intelligence when you need it. Not a byte left behind.'"
    },
    {
      q: "How do I delete my data?",
      a: "You have total control. Inside any active analysis session, click 'Clear Session Now' to immediately wipe in-memory copies and temporary cache files from our servers."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#070B14] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 overflow-hidden border-b border-slate-200/60 dark:border-slate-800">
        {/* Glow Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-tr from-blue-500/10 via-teal-500/10 to-indigo-500/10 blur-3xl -z-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-5 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Next-Gen AI Analytics Engine • Version 1.0</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                Your Data. Your Insights. <br />
                <span className="text-gradient-electric">Powered by AI.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl font-normal leading-relaxed">
                Turn raw data into meaningful insights, interactive visualizations and intelligent reports in minutes.
                Designed for students, research scholars and small businesses.
              </p>

              {/* Tagline pill */}
              <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
                <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                <span>"Intelligence when you need it. Not a byte left behind."</span>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/app/upload"
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm sm:text-base shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02]"
                >
                  <span>Start Direct Analysis</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/app/analyses"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-sm sm:text-base border border-slate-200 dark:border-slate-700 shadow-sm transition-all"
                >
                  <span>Open Workspace</span>
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500" /> 100% Free & Unlimited</span>
                <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500" /> No Login or Sign Up Required</span>
                <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-500" /> Zero Payment / No Paywalls</span>
              </div>
            </div>

            {/* Right Hero Graphic: Live ORION Interactive Visualizer */}
            <div className="lg:col-span-7 relative w-full">
              <div className="relative z-10 transition-transform">
                <OrionVisualizer
                  datasetName="Q1 Enterprise Financial Stream"
                  totalRecords={7541390}
                />
              </div>

              {/* Decorative background blur ring */}
              <div className="absolute -bottom-8 -right-8 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* Trusted By / Audience Section */}
      <section className="py-12 border-b border-slate-200/60 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-6">
            Engineered for forward-thinking researchers, university students, and small enterprises
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 items-center justify-center opacity-80">
            <div className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400">
              <School className="w-5 h-5 text-blue-600" />
              <span>University Research Labs</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400">
              <Database className="w-5 h-5 text-teal-600" />
              <span>Economics & MBA Scholars</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              <span>D2C & Retail Startups</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400">
              <FileCheck className="w-5 h-5 text-cyan-600" />
              <span>Academic Capstone Projects</span>
            </div>
          </div>
        </div>
      </section>

      {/* Product Preview Section with Interactive Tabs */}
      <section className="py-20 border-b border-slate-200/60 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">Interactive Product Walkthrough</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
              One unified workspace. Zero friction.
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mt-3 text-base">
              Replace multiple disconnected spreadsheets, Jupyter notebooks, and chart tools with a guided, intuitive environment.
            </p>

            {/* Tabs */}
            <div className="flex items-center justify-center gap-2 mt-8 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 max-w-xl mx-auto">
              <button
                onClick={() => setActiveTab('audit')}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'audit'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Data Quality Audit
              </button>
              <button
                onClick={() => setActiveTab('charts')}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'charts'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Dynamic EDA
              </button>
              <button
                onClick={() => setActiveTab('ai')}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'ai'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Gemini AI Insights
              </button>
              <button
                onClick={() => setActiveTab('report')}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'report'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                PDF Reports
              </button>
            </div>
          </div>

          {/* Tab Content Display */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden p-8 transition-all">
            {activeTab === 'audit' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-lg font-bold text-slate-900 dark:text-white">Data Quality Audit & Schema Inspection</h4>
                    <p className="text-xs text-slate-500">Detects column dtypes, missing cell %, unique values, and outlier anomalies.</p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200">
                    Audit Score: 96.5 / 100
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold uppercase tracking-wider">
                      <tr>
                        <th className="py-2.5 px-4">Column</th>
                        <th className="py-2.5 px-4">Type</th>
                        <th className="py-2.5 px-4">Missing</th>
                        <th className="py-2.5 px-4">Unique</th>
                        <th className="py-2.5 px-4">Outliers</th>
                        <th className="py-2.5 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      <tr>
                        <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-white">Study_Hours_Weekly</td>
                        <td className="py-2.5 px-4 text-slate-500">float64</td>
                        <td className="py-2.5 px-4 text-slate-500">0 (0.0%)</td>
                        <td className="py-2.5 px-4 text-slate-500">24</td>
                        <td className="py-2.5 px-4 text-slate-500">0</td>
                        <td className="py-2.5 px-4"><span className="text-emerald-600 font-semibold">Good</span></td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-white">Attendance_Pct</td>
                        <td className="py-2.5 px-4 text-slate-500">float64</td>
                        <td className="py-2.5 px-4 text-slate-500">0 (0.0%)</td>
                        <td className="py-2.5 px-4 text-slate-500">22</td>
                        <td className="py-2.5 px-4 text-slate-500">1 (Low bound)</td>
                        <td className="py-2.5 px-4"><span className="text-emerald-600 font-semibold">Good</span></td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-white">Math_Score</td>
                        <td className="py-2.5 px-4 text-slate-500">int64</td>
                        <td className="py-2.5 px-4 text-slate-500">0 (0.0%)</td>
                        <td className="py-2.5 px-4 text-slate-500">21</td>
                        <td className="py-2.5 px-4 text-slate-500">0</td>
                        <td className="py-2.5 px-4"><span className="text-emerald-600 font-semibold">Good</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'charts' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white">Exploratory Data Analysis & Dynamic Charts</h4>
                  <span className="text-xs text-blue-600 font-medium">Recharts Engine</span>
                </div>
                <p className="text-xs text-slate-500">Instantly switch between Histograms, Bar, Line, Scatter, and Pie distributions.</p>
                <div className="h-64 pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { grade: 'Doctorate', avg_score: 93.5 },
                      { grade: "Master's", avg_score: 89.2 },
                      { grade: "Bachelor's", avg_score: 79.4 },
                      { grade: 'Associate', avg_score: 71.0 },
                      { grade: 'High School', avg_score: 58.6 },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                      <XAxis dataKey="grade" stroke="#94A3B8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={11} />
                      <Tooltip contentStyle={{ background: '#0F172A', color: '#fff', borderRadius: '8px' }} />
                      <Bar dataKey="avg_score" fill="#0D9488" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {activeTab === 'ai' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-blue-600" />
                    <span>Gemini AI Insight Engine</span>
                  </h4>
                  <span className="text-xs bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 px-2.5 py-1 rounded-full font-medium">
                    Grounded in Actual Statistics
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm space-y-3">
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    "A very strong positive correlation (r = 0.88) was detected between weekly study hours and final examination score."
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong>Recommendation:</strong> Interventions targeted at students studying fewer than 8 hours weekly could yield substantial performance gains. <em>Limitation: Correlation alone does not prove causation; prior aptitude was unmeasured.</em>
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'report' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white">Publication-Ready PDF Reports</h4>
                  <span className="text-xs text-teal-600 font-medium">ReportLab High-Res Engine</span>
                </div>
                <p className="text-xs text-slate-500">Download formatted analytical executive summaries ready for professors or managers.</p>
                <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3 bg-slate-50/50 dark:bg-slate-800/30">
                  <FileCheck className="w-10 h-10 text-blue-600 mx-auto" />
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">DataLens_Report_Student_Exam_Performance.pdf</p>
                  <p className="text-xs text-slate-500">Includes Data Quality Matrix, Descriptive Tables, Gemini AI Insights, and Limitation Disclaimers.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5-Step Workflow Section (from Presentation PDF) */}
      <section id="how-it-works" className="py-20 border-b border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-semibold text-teal-600 uppercase tracking-wider mb-2">The 5-Step Pipeline</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
              One pipeline turns raw data into useful insight
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mt-3 text-base">
              A guided journey keeps the process clear, from validation to a report-ready result.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative">
              <span className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 font-bold text-xs flex items-center justify-center mb-4">1</span>
              <h4 className="font-bold text-base text-slate-900 dark:text-white mb-1">Upload & Validate</h4>
              <p className="text-xs text-blue-600 font-medium mb-2">CSV • JSON • Excel</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Checks schema, blanks, invalid formats and input structure automatically.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative">
              <span className="w-7 h-7 rounded-full bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300 font-bold text-xs flex items-center justify-center mb-4">2</span>
              <h4 className="font-bold text-base text-slate-900 dark:text-white mb-1">Clean & Prepare</h4>
              <p className="text-xs text-teal-600 font-medium mb-2">Quality checks</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Detect missing values, anomalies and duplicates with a preview before applying.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative">
              <span className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 font-bold text-xs flex items-center justify-center mb-4">3</span>
              <h4 className="font-bold text-base text-slate-900 dark:text-white mb-1">Explore Data</h4>
              <p className="text-xs text-indigo-600 font-medium mb-2">Patterns & summaries</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Review exact distributions, Pearson correlations, medians, and IQR outliers.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative">
              <span className="w-7 h-7 rounded-full bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300 font-bold text-xs flex items-center justify-center mb-4">4</span>
              <h4 className="font-bold text-base text-slate-900 dark:text-white mb-1">Visualise & Explain</h4>
              <p className="text-xs text-cyan-600 font-medium mb-2">Charts & insights</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Present findings with readable dynamic visuals and plain-English AI explanations.
              </p>
            </div>

            {/* Step 5 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative">
              <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-xs flex items-center justify-center mb-4">5</span>
              <h4 className="font-bold text-base text-slate-900 dark:text-white mb-1">Report & Clear</h4>
              <p className="text-xs text-emerald-600 font-medium mb-2">PDF & purge</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Export the executive report, then wipe ephemeral session data immediately.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 border-b border-slate-200/60 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">Core Capabilities</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
              Built for real-world research & commercial data
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 flex items-center justify-center font-bold">
                <Database className="w-5 h-5" />
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">Data Quality Audit</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Real-time quality scoring (0-100), automated missingness calculation, duplicate detection, and schema validation.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400 flex items-center justify-center font-bold">
                <RefreshCw className="w-5 h-5" />
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">Interactive Data Cleaning</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Remove duplicate rows, fill missing values with mean, median, mode, drop redundant columns, and preview transformations with zero silent mutations.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 flex items-center justify-center font-bold">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">Dynamic Recharts EDA</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Customizable histograms, scatter plots with Pearson correlation coefficients, categorical bars, and quartile distributions.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400 flex items-center justify-center font-bold">
                <Sparkles className="w-5 h-5" />
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">Google Gemini Reasoning</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Converts complex matrices into plain-English summaries, key findings, and practical recommendations without inventing false numbers.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 flex items-center justify-center font-bold">
                <Lock className="w-5 h-5" />
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">Privacy by Design</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Ephemeral in-memory processing. Your uploaded dataset is never collected for long-term storage or third-party AI model training.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 flex items-center justify-center font-bold">
                <FileCheck className="w-5 h-5" />
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">Exportable PDF Reports</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Generate polished, branded reports formatted for faculty reviews, academic submissions, and corporate presentations in seconds.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 100% Free & Unlimited Section (No Payments, No Login Required) */}
      <section id="pricing" className="py-20 border-b border-slate-200/60 dark:border-slate-800 bg-gradient-to-b from-slate-50/50 via-blue-50/20 to-white dark:from-slate-900/40 dark:via-slate-950 dark:to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider mb-4 border border-emerald-300 dark:border-emerald-800">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" /> 100% Free & Unlimited Usage
            </span>
            <h3 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
              No Subscriptions. No Paywalls. <br />
              <span className="text-gradient-electric">Direct Analytics for Everyone.</span>
            </h3>
            <p className="text-slate-600 dark:text-slate-300 mt-4 text-base sm:text-lg leading-relaxed">
              We believe students, researchers, scholars, and small businesses deserve unrestricted data intelligence.
              All features are permanently unlocked with zero payment and zero login friction.
            </p>
          </div>

          {/* Feature Showcase Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_8px_30px_rgba(20,25,45,0.04)] space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center font-bold">
                <Database className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Unlimited Dataset Uploads
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Upload CSV, Excel (.xlsx, .xls), and JSON files up to 500MB without monthly quota limits or throttling.
              </p>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Infinite analyses per month</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Automatic Data Quality Audit</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Dynamic Recharts Studio</li>
              </ul>
            </div>

            <div className="p-8 rounded-3xl bg-gradient-to-b from-blue-600 to-indigo-700 text-white shadow-xl shadow-blue-500/20 relative space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-white/20 text-white flex items-center justify-center font-bold">
                <Sparkles className="w-6 h-6 text-teal-300" />
              </div>
              <h4 className="text-xl font-extrabold text-white">
                Unrestricted Gemini AI
              </h4>
              <p className="text-xs text-blue-100 leading-relaxed">
                Integrated Google Gemini intelligence provides instant executive summaries, anomalies, recommendations, and live conversational data Q&A.
              </p>
              <ul className="space-y-2 text-xs text-blue-100 pt-2 border-t border-white/20">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-teal-300 font-bold" /> Automated executive summaries</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-teal-300 font-bold" /> AI Chat Assistant on dataset</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-teal-300 font-bold" /> Anomaly & trend discovery</li>
              </ul>
            </div>

            <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_8px_30px_rgba(20,25,45,0.04)] space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 flex items-center justify-center font-bold">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Privacy-First & Export Ready
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Zero retention guarantee. Your data is analyzed in-memory and you can download branded publication-ready PDF reports anytime.
              </p>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Instant PDF report generation</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> 1-Click Privacy Purge</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-500" /> Zero third-party training</li>
              </ul>
            </div>
          </div>

          {/* Direct Launch CTA */}
          <div className="mt-12 text-center">
            <Link
              to="/app/upload"
              className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-base shadow-xl shadow-blue-500/25 transition-all hover:scale-[1.02]"
            >
              <Sparkles className="w-5 h-5 text-teal-300" />
              <span>Start Analyzing Now — Direct & 100% Free</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 border-b border-slate-200/60 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">Frequently Asked Questions</h2>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              Everything you need to know about DataLens AI
            </h3>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full text-left py-4 px-6 flex items-center justify-between font-semibold text-sm text-slate-900 dark:text-white focus:outline-none"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openFaq === idx ? 'rotate-180 text-blue-600' : ''}`} />
                </button>
                {openFaq === idx && (
                  <div className="px-6 pb-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
