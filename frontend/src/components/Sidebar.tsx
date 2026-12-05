import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, UploadCloud, FolderKanban, MessageSquareCode,
  FileBarChart, CreditCard, Settings, ShieldCheck,
  Sparkles, Shield, User as UserIcon, Heart, Activity
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user, darkMode, toggleDarkMode } = useAuth();

  const navItems = [
    { name: 'My Analyses', path: '/app/analyses', icon: FolderKanban },
    { name: 'New Analysis', path: '/app/upload', icon: UploadCloud },
    { name: 'AI Data Assistant', path: '/app/assistant', icon: MessageSquareCode },
    { name: 'Reports', path: '/app/reports', icon: FileBarChart },
    { name: 'Founder Analytics', path: '/app/admin', icon: Activity, badge: 'Live' },
    { name: 'Settings', path: '/app/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between shrink-0 h-screen sticky top-0 transition-colors">
      <div>
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200/80 dark:border-slate-800">
          <NavLink to="/" className="flex items-center space-x-2.5">
            <img
              src="/datalens-logo.png"
              alt="DataLens AI Logo"
              className="w-8 h-8 rounded-lg object-contain shadow-sm"
            />
            <span className="font-extrabold text-lg text-slate-900 dark:text-white flex items-center gap-1">
              DataLens <span className="text-blue-600">AI</span>
            </span>
          </NavLink>
        </div>

        {/* Navigation Links */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/app/analyses'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/60'
                  }`
                }
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.name}</span>
                </div>
                {item.badge && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile & Plan Card */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        {/* Unlimited Pro Badge */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-900/90 via-blue-900/80 to-slate-900 border border-indigo-500/30 text-white shadow-lg">
          <div className="flex items-center justify-between mb-1">
            <span className="font-extrabold text-[11px] uppercase tracking-wider text-teal-300 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-teal-400" /> Unlimited
            </span>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              PRO ACTIVE
            </span>
          </div>
          <p className="text-[11px] text-slate-300 leading-tight">
            All limits removed. 100% Free & Unlimited access unlocked.
          </p>
        </div>

        {/* Thank You Note */}
        <div className="flex items-center space-x-2.5 truncate pt-1">
          <div className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 text-rose-500 flex items-center justify-center text-xs shrink-0 shadow-sm">
            <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
          </div>
          <div className="truncate">
            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
              Thank You!
            </p>
            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium truncate flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
              Direct Access • Unlimited Pro
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
