import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { telemetry } from '../services/telemetry';
import { AnalysisSession } from '../types';
import {
  UploadCloud, FileSpreadsheet, FileJson, CheckCircle2,
  AlertCircle, ShieldCheck, ArrowRight, Sparkles, X, Database
} from 'lucide-react';

export const UploadPage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [isEphemeral, setIsEphemeral] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [uploadedSession, setUploadedSession] = useState<AnalysisSession | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    setError(null);
    const validExtensions = ['.csv', '.xlsx', '.xls', '.json'];
    const ext = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();

    if (!validExtensions.includes(ext)) {
      setError(`Invalid format '${ext}'. Please upload CSV, XLSX, XLS, or JSON.`);
      return;
    }

    if (selectedFile.size > 500 * 1024 * 1024) {
      setError('File exceeds 500MB maximum size limit.');
      return;
    }

    setFile(selectedFile);
    if (!title) {
      setTitle(selectedFile.name.replace(ext, '').replace(/_/g, ' '));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to upload.');
      return;
    }

    setError(null);
    setUploading(true);
    setProgress(30);

    try {
      const interval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + 15 : prev));
      }, 150);

      const session = await api.uploadFile(file, title, isEphemeral);
      clearInterval(interval);
      setProgress(100);
      setUploadedSession(session);
      try {
        const extClean = (file.name.split('.').pop() || 'csv').toLowerCase();
        telemetry.trackUpload(file.name, extClean, file.size, session.row_count || 0);
      } catch (tErr) {
        console.warn('Telemetry upload track error:', tErr);
      }
    } catch (err: any) {
      setError(err.message || 'Upload failed.');
      setProgress(0);
    } finally {
      setUploading(false);
    }
  };

  const handleProceed = () => {
    if (uploadedSession) {
      navigate(`/app/analysis/${uploadedSession.id}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Upload & Inspect Dataset
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Upload your raw data for real-time quality verification, statistical exploration, and Gemini AI insights.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-xs text-red-600 dark:text-red-300 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!uploadedSession ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Drag & Drop Card */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer ${
              dragOver
                ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30'
                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-400 hover:bg-slate-50/50 dark:hover:bg-slate-800/40'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls,.json"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              className="hidden"
            />

            <div className="space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 mx-auto flex items-center justify-center shadow-sm">
                <UploadCloud className="w-7 h-7" />
              </div>

              {file ? (
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Selected: {file.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    Size: {(file.size / 1024 / 1024).toFixed(2)} MB • Ready for audit
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Choose a file or drag & drop here
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Supports CSV, Excel (.xlsx, .xls) and JSON up to 500MB &bull; Unlimited Free Usage
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Form Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Analysis Session Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Q1 Sales Performance Study"
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div className="flex flex-col justify-center">
              <label className="flex items-center space-x-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isEphemeral}
                  onChange={(e) => setIsEphemeral(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                  Enable Strict Ephemeral Mode
                </span>
              </label>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 pl-6">
                Auto-wipes session data upon browser disconnect or manual purge. Zero retention.
              </p>
            </div>
          </div>

          {uploading && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Processing & auditing dataset...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-300 rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!file || uploading}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-xs shadow-md shadow-blue-500/25 transition-all flex items-center gap-2"
            >
              <span>{uploading ? 'Validating Dataset...' : 'Upload & Begin Audit'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      ) : (
        /* Immediate Pre-Analysis Audit Summary Card */
        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Dataset Successfully Audited!
                </h3>
                <p className="text-xs text-slate-500">{uploadedSession.file_name}</p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300 border border-teal-200">
              Quality Score: {uploadedSession.quality_score}%
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <p className="text-[10px] uppercase font-semibold text-slate-400">Total Rows</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{uploadedSession.row_count?.toLocaleString()}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <p className="text-[10px] uppercase font-semibold text-slate-400">Total Columns</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{uploadedSession.col_count}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <p className="text-[10px] uppercase font-semibold text-slate-400">Missing Cells</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white">
                {uploadedSession.audit?.missing_cells || 0}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <p className="text-[10px] uppercase font-semibold text-slate-400">Duplicates</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white">
                {uploadedSession.audit?.duplicate_rows || 0}
              </p>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => { setUploadedSession(null); setFile(null); }}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-medium"
            >
              Upload Another Dataset
            </button>
            <button
              onClick={handleProceed}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md shadow-blue-500/25 flex items-center gap-2"
            >
              <span>Open Complete Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
