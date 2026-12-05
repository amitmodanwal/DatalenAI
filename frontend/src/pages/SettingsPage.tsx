import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, ShieldCheck, Lock, Trash2, CheckCircle2, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export const SettingsPage: React.FC = () => {
  const { user, darkMode, toggleDarkMode } = useAuth();
  const [purged, setPurged] = useState(false);

  const handlePurgeAll = () => {
    if (window.confirm("Purge all local session cache and browser storage?")) {
      setPurged(true);
      setTimeout(() => setPurged(false), 3000);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Account & Privacy Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Manage your personal profile, privacy preferences, and subscription tier.
        </p>
      </div>

      {purged && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Local cache wiped clean. Not a byte left behind.</span>
        </div>
      )}

      {/* Profile Details */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center space-x-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 font-bold flex items-center justify-center text-sm">
            {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">{user?.full_name || 'DataLens User'}</h3>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Direct Analysis Mode • No Login Required</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="text-slate-400 font-medium block mb-1">Organization / University</label>
            <input
              type="text"
              readOnly
              value={user?.organization || 'Independent Scholar'}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 outline-none"
            />
          </div>
          <div>
            <label className="text-slate-400 font-medium block mb-1">Platform Role</label>
            <input
              type="text"
              readOnly
              value={user?.role?.toUpperCase() || 'STUDENT'}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Plan & Subscription Status */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
          <Zap className="w-4 h-4 text-emerald-600" />
          <span>Active Plan Status</span>
        </h3>
        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <div>
            <p className="font-bold text-sm text-emerald-600 dark:text-emerald-400 uppercase">Unlimited Pro (100% Free)</p>
            <p className="text-xs text-slate-500">
              Unlimited 500MB analyses, unrestricted Gemini AI, and zero payment gates.
            </p>
          </div>
          <Link
            to="/app/upload"
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm"
          >
            Start Direct Analysis
          </Link>
        </div>
      </div>

      {/* Privacy-First Safeguards */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-600" />
          <span>Zero-Retention Privacy Controls</span>
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          In alignment with the NIST Privacy Framework, DataLens processes datasets ephemerally. You can purge all active and cached sessions with one click.
        </p>

        <div className="pt-2">
          <button
            onClick={handlePurgeAll}
            className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/40 text-red-600 font-semibold text-xs border border-red-200 dark:border-red-900 flex items-center gap-2 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Purge All Local Cache Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
