import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { AnalysisSession } from '../types';
import {
  FileText, Download, ArrowRight, ShieldCheck, Database,
  RefreshCw, Trash2, Search, CheckCircle2, AlertCircle
} from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const [analyses, setAnalyses] = useState<AnalysisSession[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchReports = () => {
    setLoading(true);
    api.getAnalyses()
      .then((data) => setAnalyses(data))
      .catch((err) => {
        console.error(err);
        setErrorMsg('Failed to load reports library.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleDeleteIndividual = async (id: string, title: string) => {
    if (!window.confirm(`Delete report "${title}"? This will permanently remove the analytical report and dataset.`)) {
      return;
    }
    setDeletingId(id);
    setErrorMsg(null);
    try {
      await api.deleteAnalysis(id);
      setAnalyses((prev) => prev.filter((a) => a.id !== id));
      setSuccessMsg(`Report "${title}" deleted successfully.`);
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      setErrorMsg(`Failed to delete report: ${err.message || 'Error deleting session'}`);
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteAll = async () => {
    if (analyses.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ALL ${analyses.length} reports? This will wipe all generated reports.`)) {
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      for (const item of analyses) {
        await api.deleteAnalysis(item.id);
      }
      setAnalyses([]);
      setSuccessMsg(`All reports have been deleted.`);
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      setErrorMsg(`Failed during bulk deletion: ${err.message || 'Error deleting sessions'}`);
      fetchReports();
    } finally {
      setLoading(false);
    }
  };

  const filtered = analyses.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.file_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Analytical Reports
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Download publication-ready, executive PDF reports for college submissions and business presentations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {analyses.length > 0 && (
            <button
              onClick={handleDeleteAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete All Reports</span>
            </button>
          )}
          <Link
            to="/app/upload"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
          >
            <span>New Analysis</span>
          </Link>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-xs text-red-600 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Search Input */}
      {analyses.length > 0 && (
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search reports by title or dataset name..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center space-y-2">
          <RefreshCw className="w-6 h-6 text-blue-600 animate-spin mx-auto" />
          <p className="text-xs text-slate-500">Loading reports...</p>
        </div>
      ) : analyses.length === 0 ? (
        <div className="py-20 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-8 space-y-3">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No Reports Available</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Upload and analyze a dataset to automatically generate a structured PDF report.
          </p>
          <Link
            to="/app/upload"
            className="inline-block mt-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            Create Analysis
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-8 space-y-2">
          <p className="text-xs text-slate-500">No reports matched your search "{searchTerm}".</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Generated Reports ({filtered.length}{searchTerm ? ` of ${analyses.length}` : ''})
            </h3>
            <span className="text-xs text-slate-500 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
              Verified Authentic Analytics
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((item) => (
              <div key={item.id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{item.title}</h4>
                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded font-mono">
                      PDF
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Source: {item.file_name} • {item.row_count?.toLocaleString()} records • Quality Score: {item.quality_score}%
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <Link
                    to={`/app/analysis/${item.id}`}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold"
                  >
                    View Workspace
                  </Link>
                  <a
                    href={api.getReportDownloadUrl(item.id)}
                    download
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </a>
                  {/* Individual Delete Button */}
                  <button
                    onClick={() => handleDeleteIndividual(item.id, item.title)}
                    disabled={deletingId === item.id}
                    title="Delete this report"
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-red-600 hover:border-red-200 dark:hover:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/40 transition-all"
                  >
                    {deletingId === item.id ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-red-500" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
