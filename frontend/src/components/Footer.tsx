import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Sparkles, Database, FileText, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Col */}
          <div className="md:col-span-1 space-y-4">
            <Link to="/" className="flex items-center space-x-2.5">
              <img
                src="/datalens-logo.png"
                alt="DataLens AI Logo"
                className="w-8 h-8 rounded-lg object-contain bg-white/10 p-0.5 shadow-sm"
              />
              <span className="font-bold text-xl text-white">DataLens AI</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Intelligence when you need it. Not a byte left behind.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-medium">
              <Shield className="w-3.5 h-3.5" />
              <span>Privacy-First Analytics Engine</span>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">Product</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/#features" className="hover:text-white transition-colors">Data Quality Audit</Link></li>
              <li><Link to="/#features" className="hover:text-white transition-colors">Automated EDA</Link></li>
              <li><Link to="/#features" className="hover:text-white transition-colors">Gemini AI Insights</Link></li>
              <li><Link to="/#features" className="hover:text-white transition-colors">Interactive AI Assistant</Link></li>
              <li><Link to="/#features" className="hover:text-white transition-colors">ReportLab PDF Reports</Link></li>
            </ul>
          </div>

          {/* Solutions & Plans */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">Plans & Audience</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/#pricing" className="hover:text-white transition-colors">100% Free & Unlimited</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">College Students & Faculty</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">Research Scholars</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">Small Businesses</Link></li>
            </ul>
          </div>

          {/* Thank You Note */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">Community</h4>
            <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-1">
              <p className="font-extrabold text-sm text-white flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                <span>Thank You!</span>
              </p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Thank you for using DataLens AI. Empowering students, research scholars, and entrepreneurs worldwide.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
              Supported by UP Startup Policy 2026 framework.
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} DataLens AI. All rights reserved. Zero-retention philosophy.</p>
          <div className="flex items-center space-x-6">
            <Link to="/about" className="hover:text-slate-300">About</Link>
            <Link to="/app/upload" className="hover:text-slate-300">Direct Analysis</Link>
            <Link to="/app/analyses" className="hover:text-slate-300">Workspace</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
