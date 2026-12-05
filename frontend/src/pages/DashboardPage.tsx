import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { AnalysisSession } from '../types';
import {
  BarChart3, UploadCloud, Database, Sparkles, TrendingUp,
  FileText, ShieldCheck, ArrowRight, Clock, Plus, Zap,
  CheckCircle2, AlertTriangle, Search, FileSpreadsheet, Trash2
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState<AnalysisSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [sampleLoading, setSampleLoading] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchAnalyses = async () => {
    try {
      const data = await api.getAnalyses();
      setAnalyses(data);
    } catch (err) {
      console.error('Failed to load user analyses', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalyses();
  }, []);

  const handleLoadSample = async (sampleName: 'student' | 'retail') => {
    setSampleLoading(sampleName);
    try {
      const session = await api.loadSample(sampleName);
      await refreshUser();
      navigate(`/app/analysis/${session.id}`);
    } catch (err: any) {
      alert(`Failed to load sample: ${err.message}`);
    } finally {
      setSampleLoading(null);
    }
  };

  const handleDeleteSession = async (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    if (!window.confirm('Delete this analysis session and associated temporary data?')) return;
    try {
      await api.deleteAnalysis(sessionId);
      setAnalyses((prev) => prev.filter((a) => a.id !== sessionId));
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  const filteredAnalyses = analyses.filter((a) =>
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.file_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalDatasets = analyses.length;
  const totalRows = analyses.reduce((acc, curr) => acc + (curr.row_count || 0), 0);
  const avgQuality = totalDatasets > 0
    ? (analyses.reduce((acc, curr) => acc + (curr.quality_score || 95), 0) / totalDatasets).toFixed(1)
    : '100.0';

  return (
    <div className="space-y-8 select-none">
      {/* Top Header & Search Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Analytics Workspace
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time analytics and verified dataset summaries for your account.
          </p>
        </div>

        {/* Search bar */}
        <div className="relative w-full md:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your datasets..."
            className="w-full pl-9 pr-4 py-1.5 text-xs rounded-full bg-[#F4F6FC] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Real Statistics Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center font-bold shrink-0">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Total Datasets
            </span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
              {totalDatasets}
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 flex items-center justify-center font-bold shrink-0">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Rows Analyzed
            </span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
              {totalRows.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center font-bold shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Avg Quality Score
            </span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
              {avgQuality}%
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center font-bold shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Privacy Mode
            </span>
            <p className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
              Ephemeral In-Memory
            </p>
          </div>
        </div>
      </div>

      {/* Quick Upload CTA Banner */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_8px_30px_rgba(20,25,45,0.04)] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center font-bold shrink-0">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
              Have a new dataset ready to analyze?
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload CSV or Excel (.xlsx) files for instant quality audit, dynamic charts, and AI insights.
            </p>
          </div>
        </div>

        <Link
          to="/app/upload"
          className="px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02] shrink-0"
        >
          Upload New Dataset →
        </Link>
      </div>

      {/* Sample Dataset Loader Bar */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-indigo-900 via-blue-900 to-indigo-950 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-400" />
            <h3 className="font-bold text-sm">Need a test dataset immediately?</h3>
          </div>
          <p className="text-xs text-slate-300">
            Pre-loaded student performance and retail sales records with full correlation and outlier metrics.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleLoadSample('student')}
            disabled={sampleLoading !== null}
            className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all disabled:opacity-50"
          >
            {sampleLoading === 'student' ? 'Loading...' : 'Student Exam Performance'}
          </button>
          <button
            onClick={() => handleLoadSample('retail')}
            disabled={sampleLoading !== null}
            className="px-4 py-2 rounded-full bg-teal-500 hover:bg-teal-600 text-white font-semibold text-xs shadow-sm transition-all disabled:opacity-50"
          >
            {sampleLoading === 'retail' ? 'Loading...' : 'Retail Sales Performance'}
          </button>
        </div>
      </div>

      {/* Recent Analyses List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Recent Analysis Sessions
            </h3>
            <p className="text-xs text-slate-500">
              Ephemeral and stored analytical runs with verified data quality audits.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-400">
            {filteredAnalyses.length} dataset{filteredAnalyses.length === 1 ? '' : 's'}
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800">
            Loading datasets...
          </div>
        ) : filteredAnalyses.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950 text-blue-600 mx-auto flex items-center justify-center">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              No analysis sessions found
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Upload your first CSV or Excel file or load a sample dataset above to view live visualizations and quality audits.
            </p>
            <div className="pt-2">
              <Link
                to="/app/upload"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Upload First Dataset</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAnalyses.map((s) => (
              <div
                key={s.id}
                onClick={() => navigate(`/app/analysis/${s.id}`)}
                className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-indigo-400/50 dark:hover:border-indigo-600 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                      {s.file_type}
                    </span>
                    <button
                      onClick={(e) => handleDeleteSession(e, s.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                      title="Delete Session"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mt-3 group-hover:text-indigo-600 transition-colors line-clamp-1">
                    {s.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5 truncate">
                    {s.file_name}
                  </p>

                  <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                      <span className="text-[10px] text-slate-400 block font-semibold">Rows</span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {s.row_count?.toLocaleString()}
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                      <span className="text-[10px] text-slate-400 block font-semibold">Cols</span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {s.col_count}
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                      <span className="text-[10px] text-slate-400 block font-semibold">Quality</span>
                      <span className="text-xs font-bold text-teal-600">
                        {s.quality_score}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-indigo-600 group-hover:translate-x-0.5 transition-transform">
                  <span>Open Analysis Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
