import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../services/api';
import { DashboardAnalytics, DailyTrendPoint } from '../types';
import {
  Users, UserCheck, Clock, FileSpreadsheet, FileJson,
  UploadCloud, TrendingUp, Activity, RefreshCw, DollarSign,
  Sparkles, ShieldCheck, CheckCircle2, ArrowUpRight, BarChart3,
  Layers, Zap, Calendar, Database, Eye, EyeOff, Lock, KeyRound, ChevronRight
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend
} from 'recharts';

const FOUNDER_PASSCODE = 'Amit@9115';
const UNLOCK_STORAGE_KEY = 'datalens_founder_unlocked';

export const AdminPage: React.FC = () => {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem(UNLOCK_STORAGE_KEY) === 'true';
  });
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [data, setData] = useState<DashboardAnalytics | null>(null);
  const [timeframe, setTimeframe] = useState<number>(14);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  // Monetization Simulator State
  const [conversionRate, setConversionRate] = useState<number>(5); // default 5% conversion
  const [proRatio, setProRatio] = useState<number>(40); // 40% choose Pro, 60% choose Student

  const fetchAnalytics = async (days = timeframe, isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const stats = await api.getDashboardStats(days);
      setData(stats);
      setError(null);
      setLastRefreshed(new Date());
    } catch (err: any) {
      console.error('Failed to load dashboard stats:', err);
      setError(err.message || 'Failed to load telemetry analytics.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isUnlocked) {
      fetchAnalytics(timeframe);
    }
  }, [timeframe, isUnlocked]);

  // Auto-refresh interval (every 20 seconds)
  useEffect(() => {
    if (!autoRefresh || !isUnlocked) return;
    const interval = setInterval(() => {
      fetchAnalytics(timeframe);
    }, 20000);
    return () => clearInterval(interval);
  }, [autoRefresh, timeframe, isUnlocked]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === FOUNDER_PASSCODE) {
      sessionStorage.setItem(UNLOCK_STORAGE_KEY, 'true');
      setIsUnlocked(true);
      setAuthError(null);
      setPasswordInput('');
    } else {
      setAuthError('Incorrect password. Please try again.');
    }
  };

  const handleLock = () => {
    sessionStorage.removeItem(UNLOCK_STORAGE_KEY);
    setIsUnlocked(false);
    setPasswordInput('');
    setAuthError(null);
  };

  // Time format helper
  const formatDuration = (totalSec: number) => {
    if (!totalSec || totalSec <= 0) return '0s';
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    if (mins === 0) return `${secs}s`;
    if (mins >= 60) {
      const hours = Math.floor(mins / 60);
      const remainMins = mins % 60;
      return `${hours}h ${remainMins}m`;
    }
    return `${mins}m ${secs}s`;
  };

  // Simulated Projections calculation based on real visitors
  const simulatedProjections = useMemo(() => {
    const totalVisitors = data?.overview?.total_visitors || 120;
    const potentialSubscribers = Math.round(totalVisitors * (conversionRate / 100));
    const proUsers = Math.round(potentialSubscribers * (proRatio / 100));
    const studentUsers = Math.max(0, potentialSubscribers - proUsers);
    const studentMRR = studentUsers * 99;
    const proMRR = proUsers * 299;
    const totalMRR = studentMRR + proMRR;
    const arr = totalMRR * 12;

    return {
      subscribers: potentialSubscribers,
      studentUsers,
      proUsers,
      studentMRR,
      proMRR,
      totalMRR,
      arr,
    };
  }, [data, conversionRate, proRatio]);

  // Colors for charts
  const FORMAT_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'];

  if (!isUnlocked) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/80 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center shadow-sm">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
              Founder Analytics Locked
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter your founder password to access real-time telemetry, user analytics, and revenue forecasts.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                <span>Password</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (authError) setAuthError(null);
                  }}
                  placeholder="Enter founder password"
                  autoFocus
                  className="w-full px-4 py-2.5 pr-10 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {authError && (
                <p className="text-xs font-semibold text-red-500 mt-1">{authError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Unlock Dashboard</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="py-24 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 mx-auto flex items-center justify-center animate-spin">
          <RefreshCw className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Connecting Live Telemetry...</h2>
          <p className="text-xs text-slate-500 mt-1">Aggregating visitor telemetry, file uploads, and session durations.</p>
        </div>
      </div>
    );
  }

  const overview = data?.overview || {
    total_visitors: 0,
    today_visitors: 0,
    returning_visitors: 0,
    new_visitors: 0,
    retention_rate_pct: 0,
    total_sessions: 0,
    total_time_spent_seconds: 0,
    avg_session_duration_seconds: 0,
    total_uploads: 0,
    total_records_analyzed: 0,
  };

  const fileFormats = data?.file_formats || {
    csv_count: 0,
    csv_percentage: 0,
    excel_count: 0,
    excel_percentage: 0,
    json_count: 0,
    json_percentage: 0,
    total_files: 0,
  };

  const pieData = [
    { name: 'CSV Datasets', value: fileFormats.csv_count, pct: fileFormats.csv_percentage, color: '#3B82F6' },
    { name: 'Excel (.xlsx/.xls)', value: fileFormats.excel_count, pct: fileFormats.excel_percentage, color: '#10B981' },
    { name: 'JSON Files', value: fileFormats.json_count, pct: fileFormats.json_percentage, color: '#F59E0B' },
  ].filter(item => item.value > 0 || fileFormats.total_files === 0);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-xs font-semibold mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <Activity className="w-3.5 h-3.5" />
            <span>Founder & Platform Intelligence</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Founder Analytics Dashboard
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time telemetry tracking visitors, CSV/Excel uploads, engagement duration, and monetization readiness.
          </p>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Timeframe Selector */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700/60">
            {[7, 14, 30].map((days) => (
              <button
                key={days}
                onClick={() => setTimeframe(days)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  timeframe === days
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {days} Days
              </button>
            ))}
          </div>

          {/* Auto Refresh Toggle */}
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-all ${
              autoRefresh
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
            }`}
            title={autoRefresh ? 'Live refresh active (every 20s)' : 'Auto refresh paused'}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${autoRefresh ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
            <span>{autoRefresh ? 'Live Stream' : 'Paused'}</span>
          </button>

          {/* Manual Refresh Button */}
          <button
            onClick={() => fetchAnalytics(timeframe, true)}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Sync Now</span>
          </button>

          {/* Lock Button */}
          <button
            onClick={handleLock}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-all"
            title="Lock Founder Analytics"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-700 dark:text-amber-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold">Notice:</span>
            <span>{error}</span>
          </div>
          <button
            onClick={() => fetchAnalytics(timeframe)}
            className="underline font-semibold hover:text-amber-900"
          >
            Retry
          </button>
        </div>
      )}

      {/* Top 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Daily & Total Users */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-blue-400/50 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Total Visitors
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {overview.total_visitors.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center">
              <ArrowUpRight className="w-3.5 h-3.5" />
              +{overview.today_visitors} today
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
            <span>New: <b className="text-slate-700 dark:text-slate-300">{overview.new_visitors}</b></span>
            <span>Returning: <b className="text-blue-600 dark:text-blue-400">{overview.returning_visitors}</b></span>
          </div>
        </div>

        {/* Metric 2: Repeat Users & Retention */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-emerald-400/50 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Repeat User Rate
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {overview.retention_rate_pct}%
            </span>
            <span className="text-xs font-medium text-slate-500">retention</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
            <span>Repeated: <b className="text-emerald-600 dark:text-emerald-400">{overview.returning_visitors} users</b></span>
            <span>Sessions: <b className="text-slate-700 dark:text-slate-300">{overview.total_sessions}</b></span>
          </div>
        </div>

        {/* Metric 3: Time Spent On Platform */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-violet-400/50 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Avg. Time Spent
            </span>
            <div className="w-8 h-8 rounded-xl bg-violet-50 dark:bg-violet-950 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {formatDuration(overview.avg_session_duration_seconds)}
            </span>
            <span className="text-xs font-medium text-slate-500">/ session</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
            <span>Total platform time:</span>
            <b className="text-violet-600 dark:text-violet-400">{formatDuration(overview.total_time_spent_seconds)}</b>
          </div>
        </div>

        {/* Metric 4: Total Files Uploaded & Analyzed */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-amber-400/50 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Datasets Uploaded
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <UploadCloud className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {overview.total_uploads.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">files</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
            <span>Total rows:</span>
            <b className="text-slate-700 dark:text-slate-300">{overview.total_records_analyzed.toLocaleString()} records</b>
          </div>
        </div>
      </div>

      {/* Row 2: Charts - Daily Active Users Trend & CSV vs Excel Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Active Users Area Chart (2 cols) */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                Daily Active Users Trend
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                New visitors vs. returning user visits over the last {timeframe} days.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                <span className="text-slate-600 dark:text-slate-400">New Visitors</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-slate-600 dark:text-slate-400">Returning Users</span>
              </div>
            </div>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.daily_trend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="newVisGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="returnVisGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const pData = payload[0].payload as DailyTrendPoint;
                      return (
                        <div className="p-3 bg-slate-900 text-white rounded-xl shadow-xl text-xs space-y-1.5 border border-slate-800">
                          <p className="font-bold text-slate-200">{pData.full_date || label}</p>
                          <div className="flex items-center justify-between gap-4 text-blue-300">
                            <span>New Visitors:</span>
                            <span className="font-extrabold">{pData.new_visitors}</span>
                          </div>
                          <div className="flex items-center justify-between gap-4 text-emerald-300">
                            <span>Returning Visitors:</span>
                            <span className="font-extrabold">{pData.returning_visitors}</span>
                          </div>
                          <div className="pt-1 border-t border-slate-800 flex items-center justify-between gap-4 text-slate-300 font-bold">
                            <span>Total Users:</span>
                            <span>{pData.unique_visitors}</span>
                          </div>
                          <div className="flex items-center justify-between gap-4 text-slate-400">
                            <span>Uploads:</span>
                            <span>{pData.total_uploads} (CSV: {pData.csv_uploads}, Excel: {pData.excel_uploads})</span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area type="monotone" dataKey="new_visitors" name="New Visitors" stroke="#3B82F6" strokeWidth={2.5} fillOpacity={1} fill="url(#newVisGradient)" />
                <Area type="monotone" dataKey="returning_visitors" name="Returning Users" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#returnVisGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* File Formats: CSV vs Excel vs JSON (1 col) */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              CSV vs. Excel Uploads
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Breakdown of formats users upload for AI auditing.
            </p>
          </div>

          <div className="h-48 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || FORMAT_COLORS[index % FORMAT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0].payload;
                      return (
                        <div className="p-2.5 bg-slate-900 text-white rounded-lg shadow-lg text-xs space-y-1">
                          <p className="font-bold">{item.name}</p>
                          <p className="text-slate-300">{item.value} files ({item.pct}%)</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-black text-slate-900 dark:text-white">{fileFormats.total_files}</span>
              <span className="text-[10px] text-slate-500 uppercase font-semibold">Total Files</span>
            </div>
          </div>

          {/* Detailed breakdown list */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                <span className="text-slate-700 dark:text-slate-300 font-semibold">CSV Datasets</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-white">{fileFormats.csv_count}</span>
                <span className="text-[11px] text-slate-500">({fileFormats.csv_percentage}%)</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-slate-700 dark:text-slate-300 font-semibold">Excel (.xlsx / .xls)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-white">{fileFormats.excel_count}</span>
                <span className="text-[11px] text-slate-500">({fileFormats.excel_percentage}%)</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="text-slate-700 dark:text-slate-300 font-semibold">JSON Files</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-white">{fileFormats.json_count}</span>
                <span className="text-[11px] text-slate-500">({fileFormats.json_percentage}%)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Daily Uploads Bar Chart & Time Spent by Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Uploads Bar Chart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                Daily Upload Activity (CSV vs. Excel)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Volume of data files uploaded daily over {timeframe} days.
              </p>
            </div>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.daily_trend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const p = payload[0].payload as DailyTrendPoint;
                      return (
                        <div className="p-3 bg-slate-900 text-white rounded-xl shadow-lg text-xs space-y-1">
                          <p className="font-bold">{p.full_date || label}</p>
                          <p className="text-blue-300">CSV Files: <b>{p.csv_uploads}</b></p>
                          <p className="text-emerald-300">Excel Files: <b>{p.excel_uploads}</b></p>
                          <p className="text-slate-300 font-bold border-t border-slate-800 pt-1">Total: {p.total_uploads}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                <Bar dataKey="csv_uploads" name="CSV Files" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="excel_uploads" name="Excel Files" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Time Spent by Website Section */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-violet-600" />
              Time Spent by Platform Section
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Where users spend their active attention across the website.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {(data?.section_time_spent || []).map((sec, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800 dark:text-slate-200">{sec.section}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 font-medium">{formatDuration(sec.seconds)}</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">{sec.percentage}%</span>
                  </div>
                </div>
                {/* Progress bar */}
                <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${sec.percentage}%`,
                      backgroundColor: sec.color || FORMAT_COLORS[idx % FORMAT_COLORS.length]
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-violet-50/60 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-900/50 text-xs text-violet-900 dark:text-violet-300 flex items-center gap-2">
            <Zap className="w-4 h-4 text-violet-600 shrink-0" />
            <span>
              <b>High Engagement:</b> Users spend the highest time in the <b>Workspace Studio</b> testing graphs & cleaning filters.
            </span>
          </div>
        </div>
      </div>

      {/* Row 4: Future Monetization & Revenue Simulator (Requested by User) */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-500/30 shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-teal-300 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
              <span>Future Monetization & Pricing Simulator</span>
            </div>
            <h2 className="text-xl font-black tracking-tight text-white">
              Revenue Forecast & Conversion Modeler
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Analyze how adding paid tiers (₹99 Student / ₹299 Pro) converts your actual traffic into monthly recurring revenue.
            </p>
          </div>

          {/* Founder summary pill */}
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10 text-xs">
            <div>
              <p className="text-[10px] text-slate-300 uppercase font-semibold">Current Active Audience</p>
              <p className="text-base font-black text-white">{overview.total_visitors} Visitors</p>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div>
              <p className="text-[10px] text-slate-300 uppercase font-semibold">Repeat Users</p>
              <p className="text-base font-black text-emerald-400">{overview.returning_visitors} Users</p>
            </div>
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-black/30 p-5 rounded-2xl border border-white/10">
          {/* Conversion Rate Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200">Expected Paid Conversion Rate:</span>
              <span className="font-extrabold text-teal-300 text-sm">{conversionRate}%</span>
            </div>
            <input
              type="range"
              min="1"
              max="20"
              step="1"
              value={conversionRate}
              onChange={(e) => setConversionRate(Number(e.target.value))}
              className="w-full accent-teal-400 h-2 bg-slate-700 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>1% (Conservative)</span>
              <span>5% (Industry avg)</span>
              <span>15% (High conversion)</span>
              <span>20% (Optimistic)</span>
            </div>
          </div>

          {/* Plan Ratio Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200">Pro Plan Share vs. Student Plan:</span>
              <span className="font-extrabold text-indigo-300 text-sm">{proRatio}% Pro / {100 - proRatio}% Student</span>
            </div>
            <input
              type="range"
              min="10"
              max="90"
              step="5"
              value={proRatio}
              onChange={(e) => setProRatio(Number(e.target.value))}
              className="w-full accent-indigo-400 h-2 bg-slate-700 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>10% Pro (College heavy)</span>
              <span>50/50 Balanced</span>
              <span>90% Pro (Enterprise heavy)</span>
            </div>
          </div>
        </div>

        {/* Projected Financial Results */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Projected Subscribers
            </span>
            <p className="text-2xl font-black text-white">{simulatedProjections.subscribers}</p>
            <p className="text-[11px] text-slate-400">
              {simulatedProjections.studentUsers} Student + {simulatedProjections.proUsers} Pro
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Student Revenue (₹99/mo)
            </span>
            <p className="text-2xl font-black text-blue-300">
              ₹{simulatedProjections.studentMRR.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-400">Recurring / month</p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400">
              Pro Revenue (₹299/mo)
            </span>
            <p className="text-2xl font-black text-teal-300">
              ₹{simulatedProjections.proMRR.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-400">High-volume users</p>
          </div>

          <div className="p-4 rounded-2xl bg-teal-500/10 border border-teal-500/30 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
              Projected Monthly MRR
            </span>
            <p className="text-3xl font-black text-emerald-400">
              ₹{simulatedProjections.totalMRR.toLocaleString()}
            </p>
            <p className="text-[11px] text-teal-300/80 font-bold">
              ₹{simulatedProjections.arr.toLocaleString()} ARR (Annual)
            </p>
          </div>
        </div>
      </div>

      {/* Row 5: Live Activity Feed (Telemetry Stream from Clients) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              Live User Telemetry Stream
            </h2>
          </div>
          <div className="text-[11px] text-slate-500 flex items-center gap-2">
            <span>Last sync: {lastRefreshed.toLocaleTimeString()}</span>
            <span>•</span>
            <span>{(data?.recent_activity || []).length} recent actions</span>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
          {(data?.recent_activity || []).length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No recent events logged yet. Navigate through the site or upload files to see live telemetry stream.
            </div>
          ) : (
            (data?.recent_activity || []).map((evt) => (
              <div key={evt.id} className="p-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 flex items-center justify-between gap-4 transition-all">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    evt.event_type === 'file_upload'
                      ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-600'
                      : evt.event_type === 'ai_chat'
                      ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-600'
                      : evt.event_type === 'clean_run'
                      ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-600'
                      : 'bg-blue-50 dark:bg-blue-950/60 text-blue-600'
                  }`}>
                    {evt.event_type === 'file_upload' ? (
                      <UploadCloud className="w-4 h-4" />
                    ) : evt.event_type === 'ai_chat' ? (
                      <Sparkles className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                      {evt.description}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                      <span className="font-mono text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                        {evt.path || '/'}
                      </span>
                      {evt.file_type && (
                        <span className="uppercase font-bold text-[10px] text-blue-600 dark:text-blue-400">
                          {evt.file_type}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[11px] text-slate-400 font-medium">{evt.timestamp}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
export default AdminPage;
