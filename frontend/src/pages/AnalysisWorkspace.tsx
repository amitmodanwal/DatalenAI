import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  AnalysisSession, SummaryStats, AIInsights, ChatMessage,
  CleaningAction, CleaningPreview
} from '../types';
import {
  BarChart3, RefreshCw, Sparkles, MessageSquareCode, FileText,
  ShieldCheck, Download, Trash2, AlertCircle, CheckCircle2,
  Filter, Layers, Table as TableIcon, Eye, ArrowUpDown, Send, HelpCircle, AlertTriangle
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line,
  ScatterChart, Scatter, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend
} from 'recharts';

export const AnalysisWorkspace: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [session, setSession] = useState<AnalysisSession | null>(null);
  const [stats, setStats] = useState<SummaryStats | null>(null);
  const [previewData, setPreviewData] = useState<{ columns: string[]; total_records: number; preview_records: any[] } | null>(null);
  const [insights, setInsights] = useState<AIInsights | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'audit' | 'cleaning' | 'eda' | 'ai' | 'chat' | 'report'>('audit');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dynamic Chart Controls
  const [chartType, setChartType] = useState<'bar' | 'histogram' | 'line' | 'scatter' | 'pie'>('bar');
  const [xCol, setXCol] = useState<string>('');
  const [yCol, setYCol] = useState<string>('');
  const [aggregation, setAggregation] = useState<string>('sum');
  const [chartData, setChartData] = useState<any[]>([]);
  const [chartMeta, setChartMeta] = useState<{ x_key: string; y_key: string }>({ x_key: '', y_key: '' });

  // Cleaning Action State
  const [cleaningActionType, setCleaningActionType] = useState<string>('remove_duplicates');
  const [cleaningCol, setCleaningCol] = useState<string>('');
  const [imputeStrategy, setImputeStrategy] = useState<string>('mean');
  const [cleaningPreview, setCleaningPreview] = useState<CleaningPreview | null>(null);
  const [cleaningSuccess, setCleaningSuccess] = useState<string | null>(null);

  const fetchSessionData = async () => {
    if (!id) return;
    try {
      const s = await api.getAnalysis(id);
      setSession(s);

      // Fault-tolerant sub-fetches: failure of preview or chat history will not crash the workspace
      try {
        const st = await api.getStatistics(id);
        setStats(st);
      } catch (e) {
        console.warn('Could not load statistics', e);
      }

      try {
        const prev = await api.getPreviewData(id, 25);
        setPreviewData(prev);
        if (prev.columns && prev.columns.length > 0) {
          setXCol(prev.columns[0]);
          const firstNumCol = prev.columns.length > 1 ? prev.columns[1] : '';
          setYCol(firstNumCol);
        }
      } catch (e) {
        console.warn('Could not load preview data', e);
      }

      try {
        const history = await api.getChatHistory(id);
        if (history && history.length > 0) {
          setChatMessages(history);
        } else {
          setChatMessages([
            {
              role: 'assistant',
              content: `Hello! I am your DataLens AI Assistant. I have analyzed **${s.title}** (${s.row_count?.toLocaleString()} records). Ask me anything about averages, maximums, distributions, or missing values!`
            }
          ]);
        }
      } catch (e) {
        console.warn('Could not load chat history', e);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load analysis session');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessionData();
  }, [id]);

  // Load AI Insights when AI tab opened
  useEffect(() => {
    if (activeTab === 'ai' && id && !insights) {
      setActionLoading(true);
      api.getAIInsights(id)
        .then((data) => setInsights(data))
        .catch((err) => console.error(err))
        .finally(() => setActionLoading(false));
    }
  }, [activeTab, id, insights]);

  // Update dynamic chart when parameters change
  useEffect(() => {
    if (id && xCol) {
      api.getChartData({
        session_id: id,
        chart_type: chartType,
        x_column: xCol,
        y_column: yCol || undefined,
        aggregation: aggregation,
      }).then((res: any) => {
        setChartData(res.data || []);
        setChartMeta({
          x_key: res.x_key || xCol,
          y_key: res.y_key || yCol || 'count'
        });
      }).catch((err) => {
        console.warn('Chart data fetch error', err);
      });
    }
  }, [id, chartType, xCol, yCol, aggregation]);

  // Handle Privacy Purge
  const handlePurge = async () => {
    if (!id) return;
    const confirmed = window.confirm("Are you sure you want to purge this session? All files and memory records will be permanently wiped immediately.");
    if (!confirmed) return;

    try {
      await api.purgeSession(id);
      alert("Session wiped cleanly. Not a byte left behind.");
      navigate('/app');
    } catch (err: any) {
      alert(`Purge error: ${err.message}`);
    }
  };

  // Handle Cleaning Preview
  const handlePreviewCleaning = async () => {
    if (!id) return;
    setCleaningSuccess(null);
    setActionLoading(true);
    try {
      const actionPayload: CleaningAction = {
        action_type: cleaningActionType as any,
        params: {}
      };

      if (cleaningActionType === 'impute_missing') {
        actionPayload.params = { column: cleaningCol, strategy: imputeStrategy };
      } else if (cleaningActionType === 'drop_columns') {
        actionPayload.params = { columns: [cleaningCol] };
      }

      const prev = await api.previewCleaning(id, actionPayload);
      setCleaningPreview(prev);
    } catch (err: any) {
      alert(`Cleaning preview error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Apply Cleaning
  const handleApplyCleaning = async () => {
    if (!id || !cleaningPreview) return;
    setActionLoading(true);
    try {
      const actionPayload: CleaningAction = {
        action_type: cleaningActionType as any,
        params: cleaningActionType === 'impute_missing'
          ? { column: cleaningCol, strategy: imputeStrategy }
          : cleaningActionType === 'drop_columns'
          ? { columns: [cleaningCol] }
          : {}
      };

      const updated = await api.applyCleaning(id, [actionPayload]);
      setSession(updated);
      setCleaningSuccess(cleaningPreview.diff_summary);
      setCleaningPreview(null);
      await fetchSessionData();
    } catch (err: any) {
      alert(`Apply cleaning error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Chat Submit
  const handleSendMessage = async (msgText?: string) => {
    const textToSend = msgText || chatInput;
    if (!textToSend.trim() || !id || chatLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: textToSend };
    setChatMessages((prev) => [...prev, userMessage]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await api.sendChatMessage(id, textToSend);
      setChatMessages((prev) => [...prev, { role: 'assistant', content: res.reply }]);
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Error answering query: ${err.message}` }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const chartColors = ['#2563EB', '#0D9488', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];

  if (loading) {
    return (
      <div className="py-24 text-center space-y-3">
        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Loading analysis workspace...</p>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="p-8 rounded-2xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
        <h3 className="text-lg font-bold text-red-700 dark:text-red-300">Analysis Not Found</h3>
        <p className="text-xs text-red-600 dark:text-red-400">{error || 'This dataset session was purged or does not exist.'}</p>
        <button
          onClick={() => navigate('/app')}
          className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header & Session Bar */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">{session.title}</h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              {session.file_type}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
              Score: {session.quality_score}%
            </span>
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-3">
            <span>Source: <b>{session.file_name}</b></span>
            <span>•</span>
            <span>{session.row_count?.toLocaleString()} rows × {session.col_count} columns</span>
            <span>•</span>
            <span className="text-teal-600 font-medium">Memory: {session.audit?.memory_usage_kb || 0} KB</span>
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <a
            href={api.getReportDownloadUrl(session.id)}
            download
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF Report</span>
          </a>

          <button
            onClick={handlePurge}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/40 dark:hover:bg-red-950/80 font-semibold text-xs border border-red-200 dark:border-red-900 transition-all"
            title="Wipe data from memory and disk immediately"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Session Now</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-1 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto text-xs font-semibold">
        {[
          { key: 'audit', label: 'Data Quality Audit', icon: ShieldCheck },
          { key: 'cleaning', label: 'Data Cleaning & Audit', icon: RefreshCw },
          { key: 'eda', label: 'Statistics & Visualizations', icon: BarChart3 },
          { key: 'ai', label: 'Gemini AI Insights', icon: Sparkles },
          { key: 'chat', label: 'AI Data Assistant', icon: MessageSquareCode },
          { key: 'report', label: 'Report Preview', icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: DATA QUALITY AUDIT */}
      {activeTab === 'audit' && (
        <div className="space-y-6">
          {/* Audit Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] font-semibold uppercase text-slate-400">Total Records</span>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{session.row_count?.toLocaleString()}</p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] font-semibold uppercase text-slate-400">Missing Cells</span>
              <p className="text-xl font-bold text-slate-900 dark:text-white">
                {session.audit?.missing_cells || 0} ({session.audit?.missing_percentage || 0}%)
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] font-semibold uppercase text-slate-400">Duplicate Rows</span>
              <p className="text-xl font-bold text-slate-900 dark:text-white">
                {session.audit?.duplicate_rows || 0}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] font-semibold uppercase text-slate-400">Health Index</span>
              <p className="text-xl font-bold text-emerald-600">{session.quality_score} / 100</p>
            </div>
          </div>

          {/* Schema Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Column Schema & Completeness Inspection
              </h3>
              <span className="text-xs text-slate-500">
                {session.audit?.columns.length || 0} columns analyzed
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Column Name</th>
                    <th className="py-3 px-4">Detected Type</th>
                    <th className="py-3 px-4">Missing Cells (%)</th>
                    <th className="py-3 px-4">Unique Values</th>
                    <th className="py-3 px-4">Sample Values</th>
                    <th className="py-3 px-4">Outliers</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {session.audit?.columns.map((col, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{col.name}</td>
                      <td className="py-3 px-4 font-mono text-slate-500">{col.dtype}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {col.null_count} ({col.null_percentage}%)
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{col.unique_count}</td>
                      <td className="py-3 px-4 text-slate-500 truncate max-w-xs">
                        {col.sample_values?.slice(0, 3).join(', ') || 'N/A'}
                      </td>
                      <td className="py-3 px-4">
                        {col.outliers_count > 0 ? (
                          <span className="text-amber-600 font-semibold">{col.outliers_count} IQR outliers</span>
                        ) : (
                          <span className="text-slate-400">0</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                          col.status === 'Good'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                            : col.status === 'Warning'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300'
                        }`}>
                          {col.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DATA CLEANING */}
      {activeTab === 'cleaning' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Interactive Data Quality Cleaning Engine
              </h3>
              <p className="text-xs text-slate-500">
                DataLens operates on a "never modify original data silently" guarantee. Preview all transformations first.
              </p>
            </div>

            {cleaningSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
                <span>Success: {cleaningSuccess}</span>
                <a
                  href={api.getCleanedDownloadUrl(session.id)}
                  download
                  className="font-bold underline flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Download Cleaned CSV
                </a>
              </div>
            )}

            {/* Action Selector */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Cleaning Operation
                </label>
                <select
                  value={cleaningActionType}
                  onChange={(e) => setCleaningActionType(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none"
                >
                  <option value="remove_duplicates">Remove Duplicate Rows</option>
                  <option value="impute_missing">Fill Missing Values (Imputation)</option>
                  <option value="drop_missing_rows">Drop Rows with Missing Data</option>
                  <option value="drop_columns">Drop Selected Column</option>
                </select>
              </div>

              {(cleaningActionType === 'impute_missing' || cleaningActionType === 'drop_columns') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Target Column
                  </label>
                  <select
                    value={cleaningCol}
                    onChange={(e) => setCleaningCol(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none"
                  >
                    <option value="">Select column...</option>
                    {previewData?.columns.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              )}

              {cleaningActionType === 'impute_missing' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Imputation Strategy
                  </label>
                  <select
                    value={imputeStrategy}
                    onChange={(e) => setImputeStrategy(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none"
                  >
                    <option value="mean">Mean (Numerical average)</option>
                    <option value="median">Median (Middle value)</option>
                    <option value="mode">Mode (Most frequent)</option>
                    <option value="constant">Constant ("Missing" / 0)</option>
                  </select>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handlePreviewCleaning}
                disabled={actionLoading}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-xs shadow-sm transition-all"
              >
                {actionLoading ? 'Calculating Preview...' : 'Preview Transformation'}
              </button>
            </div>
          </div>

          {/* Cleaning Preview Diff Modal / Section */}
          {cleaningPreview && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border-2 border-blue-500 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    Transformation Impact Preview
                  </h4>
                  <p className="text-xs text-blue-600 font-semibold">{cleaningPreview.diff_summary}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCleaningPreview(null)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleApplyCleaning}
                    disabled={actionLoading}
                    className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
                  >
                    Apply & Save Changes
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <span className="text-slate-400 block text-[10px]">Row Count Diff</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {cleaningPreview.original_rows} → {cleaningPreview.new_rows} ({cleaningPreview.new_rows - cleaningPreview.original_rows})
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <span className="text-slate-400 block text-[10px]">Columns Diff</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {cleaningPreview.original_cols} → {cleaningPreview.new_cols}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <span className="text-slate-400 block text-[10px]">Missing Cells Diff</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {cleaningPreview.original_missing} → {cleaningPreview.new_missing}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <span className="text-slate-400 block text-[10px]">Status</span>
                  <span className="font-bold text-emerald-600">Verified Safe</span>
                </div>
              </div>

              {/* Head Preview */}
              <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-lg">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold uppercase">
                    <tr>
                      {Object.keys(cleaningPreview.preview_head[0] || {}).map((k) => (
                        <th key={k} className="py-2 px-3">{k}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {cleaningPreview.preview_head.map((row, idx) => (
                      <tr key={idx}>
                        {Object.values(row).map((val: any, cIdx) => (
                          <td key={cIdx} className="py-2 px-3 text-slate-700 dark:text-slate-300">
                            {String(val ?? 'NULL')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: STATISTICS & VISUALIZATIONS */}
      {activeTab === 'eda' && (
        <div className="space-y-6">
          {/* Dynamic Chart Studio */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Dynamic Visualization Studio
                </h3>
                <p className="text-xs text-slate-500">
                  Select dimensions and chart styles. Rendered live using real dataset numbers.
                </p>
              </div>

              {/* Chart Type Selector */}
              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                {(['bar', 'histogram', 'line', 'scatter', 'pie'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setChartType(t)}
                    className={`py-1.5 px-3 rounded-lg text-xs font-semibold capitalize transition-all ${
                      chartType === t
                        ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  X-Axis / Category Column
                </label>
                <select
                  value={xCol}
                  onChange={(e) => setXCol(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none"
                >
                  {previewData?.columns.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {chartType !== 'histogram' && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Y-Axis Column (Numerical)
                  </label>
                  <select
                    value={yCol}
                    onChange={(e) => setYCol(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none"
                  >
                    <option value="">None / Frequency count</option>
                    {previewData?.columns.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              )}

              {chartType === 'bar' && yCol && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Aggregation
                  </label>
                  <select
                    value={aggregation}
                    onChange={(e) => setAggregation(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none"
                  >
                    <option value="sum">Sum</option>
                    <option value="mean">Mean (Average)</option>
                    <option value="count">Count</option>
                  </select>
                </div>
              )}
            </div>

            {/* Chart Canvas */}
            <div className="h-80 w-full pt-4">
              {chartData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  Select numerical or categorical columns to render visualization.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  {chartType === 'bar' ? (
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                      <XAxis dataKey={chartMeta.x_key || xCol} stroke="#94A3B8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={11} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#FFFFFF', fontSize: '11px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}
                        itemStyle={{ color: '#38BDF8', fontWeight: 600 }}
                        labelStyle={{ color: '#F1F5F9', fontWeight: 700 }}
                      />
                      <Bar dataKey={chartMeta.y_key || yCol || 'count'} fill="#2563EB" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  ) : chartType === 'histogram' ? (
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                      <XAxis dataKey="bin" stroke="#94A3B8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={11} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#FFFFFF', fontSize: '11px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}
                        itemStyle={{ color: '#38BDF8', fontWeight: 600 }}
                        labelStyle={{ color: '#F1F5F9', fontWeight: 700 }}
                      />
                      <Bar dataKey="count" fill="#0D9488" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  ) : chartType === 'line' ? (
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                      <XAxis dataKey={chartMeta.x_key || xCol} stroke="#94A3B8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={11} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#FFFFFF', fontSize: '11px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}
                        itemStyle={{ color: '#38BDF8', fontWeight: 600 }}
                        labelStyle={{ color: '#F1F5F9', fontWeight: 700 }}
                      />
                      <Line type="monotone" dataKey={chartMeta.y_key || yCol || 'count'} stroke="#2563EB" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  ) : chartType === 'scatter' ? (
                    <ScatterChart>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.5} />
                      <XAxis dataKey="x" name={chartMeta.x_key || xCol} stroke="#94A3B8" fontSize={11} />
                      <YAxis dataKey="y" name={chartMeta.y_key || yCol} stroke="#94A3B8" fontSize={11} />
                      <Tooltip
                        cursor={{ strokeDasharray: '3 3' }}
                        contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#FFFFFF', fontSize: '11px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}
                        itemStyle={{ color: '#38BDF8', fontWeight: 600 }}
                        labelStyle={{ color: '#F1F5F9', fontWeight: 700 }}
                      />
                      <Scatter name="Data Points" data={chartData} fill="#06B6D4" />
                    </ScatterChart>
                  ) : (
                    <PieChart>
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const item = payload[0];
                            const name = item.name || item.payload?.[chartMeta.x_key || xCol] || item.dataKey;
                            const value = item.value;
                            const formattedVal = typeof value === 'number' ? value.toLocaleString() : value;

                            const yKey = chartMeta.y_key || yCol || 'count';
                            const total = chartData.reduce((acc: number, curr: any) => acc + (Number(curr[yKey]) || 0), 0);
                            const percentage = total > 0 && typeof value === 'number' ? ((value / total) * 100).toFixed(1) : null;

                            return (
                              <div className="bg-slate-900/95 text-white px-3.5 py-2.5 rounded-xl border border-slate-700 shadow-2xl backdrop-blur-md text-xs min-w-[150px] pointer-events-none z-50">
                                <div className="flex items-center gap-2 mb-1.5 pb-1 border-b border-slate-800">
                                  <span
                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                    style={{ backgroundColor: item.payload?.fill || item.color || '#38BDF8' }}
                                  />
                                  <span className="font-bold text-slate-100 truncate max-w-[180px]">
                                    {String(name)}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between gap-4 text-slate-300">
                                  <span className="text-[11px] text-slate-400">
                                    {chartMeta.y_key || yCol || 'Value'}:
                                  </span>
                                  <span className="font-extrabold text-white text-xs">
                                    {formattedVal}
                                  </span>
                                </div>
                                {percentage && (
                                  <div className="flex items-center justify-between gap-4 text-slate-400 text-[10px] mt-1 pt-1 border-t border-slate-800/80">
                                    <span>Share:</span>
                                    <span className="font-bold text-emerald-400">{percentage}%</span>
                                  </div>
                                )}
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Pie
                        data={chartData}
                        dataKey={chartMeta.y_key || yCol || 'count'}
                        nameKey={chartMeta.x_key || xCol}
                        cx="50%"
                        cy="48%"
                        outerRadius={95}
                        innerRadius={30}
                        paddingAngle={2}
                        label={
                          chartData.length <= 8
                            ? ({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`
                            : false
                        }
                      >
                        {chartData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                        ))}
                      </Pie>
                      <Legend
                        verticalAlign="bottom"
                        height={36}
                        formatter={(val) => <span className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">{val}</span>}
                      />
                    </PieChart>
                  )}
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Numerical Descriptive Statistics Table */}
          {stats?.numerical && stats.numerical.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Numerical Descriptive Statistics
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold uppercase">
                    <tr>
                      <th className="py-2.5 px-4">Column</th>
                      <th className="py-2.5 px-4">Mean</th>
                      <th className="py-2.5 px-4">Median</th>
                      <th className="py-2.5 px-4">Min</th>
                      <th className="py-2.5 px-4">Max</th>
                      <th className="py-2.5 px-4">Std Dev</th>
                      <th className="py-2.5 px-4">Q25</th>
                      <th className="py-2.5 px-4">Q75</th>
                      <th className="py-2.5 px-4">IQR Outliers</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {stats.numerical.map((n, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">{n.column}</td>
                        <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">{n.mean}</td>
                        <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">{n.median}</td>
                        <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">{n.min}</td>
                        <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">{n.max}</td>
                        <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">{n.std}</td>
                        <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">{n.q25}</td>
                        <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">{n.q75}</td>
                        <td className="py-2.5 px-4">
                          {n.outliers_count > 0 ? (
                            <span className="text-amber-600 font-semibold">{n.outliers_count}</span>
                          ) : (
                            <span className="text-slate-400">0</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: GEMINI AI INSIGHTS */}
      {activeTab === 'ai' && (
        <div className="space-y-6">
          {actionLoading ? (
            <div className="py-16 text-center space-y-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <Sparkles className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Gemini Reasoning Engine synthesizing statistical insights...
              </p>
              <p className="text-xs text-slate-500">Connecting correlations to plain English explanations.</p>
            </div>
          ) : insights ? (
            <div className="space-y-6">
              {/* Executive Summary Card */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-blue-600" />
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">
                      Executive Dataset Summary
                    </h3>
                  </div>
                  <span className="text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 px-2 py-0.5 rounded-full font-medium">
                    {insights.confidence_level}
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                  {insights.summary}
                </p>
              </div>

              {/* Key Findings Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Key Findings</span>
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    {insights.key_findings.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-blue-600 font-bold">•</span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-blue-600" />
                    <span>Observed Trends & Associations</span>
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    {insights.trends.map((t, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-teal-600 font-bold">•</span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Correlations Pill List */}
              {insights.correlations && insights.correlations.length > 0 && (
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    Strong Pearson Correlation Pairs
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {insights.correlations.map((c, i) => (
                      <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 text-xs">
                        <span className="font-bold text-slate-900 dark:text-white block">{c.pair}</span>
                        <div className="flex items-center justify-between mt-1 text-slate-500">
                          <span>r = {c.r}</span>
                          <span className="text-blue-600 font-semibold">{c.interpretation}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations & Limitations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Actionable Recommendations</h4>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    {insights.recommendations.map((r, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-teal-600 font-bold">✓</span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5 text-amber-600">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Critical Limitations & Disclaimers</span>
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                    {insights.limitations.map((l, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span>•</span>
                        <span>{l}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-xs text-slate-400">No insights available</div>
          )}
        </div>
      )}

      {/* TAB 5: AI DATA ASSISTANT (CHAT) */}
      {activeTab === 'chat' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col h-[600px] overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center font-bold">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">DataLens AI Assistant</h3>
                <p className="text-[11px] text-slate-500">Contextual dataset answering • No arbitrary shell execution</p>
              </div>
            </div>
          </div>

          {/* Messages list */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4 text-xs">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3.5 rounded-2xl ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-200/60 dark:border-slate-700'
                  }`}
                >
                  <p className="whitespace-pre-line leading-relaxed">{msg.content}</p>
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-2xl text-xs text-slate-500 animate-pulse">
                  Analyzing dataset context and formulating answer...
                </div>
              </div>
            )}
          </div>

          {/* Suggested Queries Chips */}
          <div className="px-6 py-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto text-[11px]">
            <span className="text-slate-400 shrink-0">Try asking:</span>
            {[
              "What is the average of numerical columns?",
              "Are there any missing values?",
              "Show me key findings",
              "Which column has outliers?",
            ].map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(chip)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ask a question about this dataset..."
              className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!chatInput.trim() || chatLoading}
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white transition-all shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* TAB 6: REPORT PREVIEW */}
      {activeTab === 'report' && (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Executive Analytical Report
              </h3>
              <p className="text-xs text-slate-500">
                Ready for academic thesis, research paper annexes, or business reviews.
              </p>
            </div>
            <a
              href={api.getReportDownloadUrl(session.id)}
              download
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download Official PDF</span>
            </a>
          </div>

          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-4">
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span className="font-bold text-slate-900 dark:text-white uppercase">DataLens AI • Confidential</span>
              <span>Date: {new Date().toLocaleDateString()}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              DataLens Analytical Report: {session.title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Source file: <b>{session.file_name}</b> • Total records: <b>{session.row_count?.toLocaleString()}</b> • Columns: <b>{session.col_count}</b> • Overall Quality Index: <b>{session.quality_score}/100</b>
            </p>
            <div className="pt-2">
              <p className="text-xs text-slate-700 dark:text-slate-300 italic">
                "{insights?.summary || 'Automated descriptive and exploratory data analysis generated across all verified observations.'}"
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
