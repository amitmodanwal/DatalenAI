import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { AnalysisSession, ChatMessage } from '../types';
import { Sparkles, MessageSquareCode, Send, Database, HelpCircle, ArrowRight } from 'lucide-react';

export const AssistantPage: React.FC = () => {
  const [analyses, setAnalyses] = useState<AnalysisSession[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    api.getAnalyses()
      .then((data) => {
        setAnalyses(data);
        if (data.length > 0) {
          setSelectedSessionId(data[0].id);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setInitialLoading(false));
  }, []);

  useEffect(() => {
    if (selectedSessionId) {
      api.getChatHistory(selectedSessionId)
        .then((hist) => {
          if (hist.length > 0) {
            setMessages(hist);
          } else {
            const curr = analyses.find((a) => a.id === selectedSessionId);
            setMessages([
              {
                role: 'assistant',
                content: `Hello! I am your DataLens AI Assistant. I am focused on **${curr?.title || 'the selected dataset'}**. How can I help you explore this data?`
              }
            ]);
          }
        })
        .catch((err) => console.error(err));
    }
  }, [selectedSessionId, analyses]);

  const handleSend = async (queryText?: string) => {
    const text = queryText || input;
    if (!text.trim() || !selectedSessionId || loading) return;

    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.sendChatMessage(selectedSessionId, text);
      setMessages((prev) => [...prev, { role: 'assistant', content: res.reply }]);
    } catch (err: any) {
      setMessages((prev) => [...prev, { role: 'assistant', content: `Error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            AI Data Assistant
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Ask natural language questions about your data. Grounded in verified statistics.
          </p>
        </div>

        {/* Dataset Switcher */}
        {analyses.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Active Dataset:</span>
            <select
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium outline-none"
            >
              {analyses.map((a) => (
                <option key={a.id} value={a.id}>{a.title} ({a.row_count?.toLocaleString()} rows)</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {analyses.length === 0 && !initialLoading ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-4">
          <Database className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-base text-slate-800 dark:text-slate-200">No Datasets Available</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Please upload a dataset or load a sample from the dashboard to start interacting with the AI Assistant.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col h-[650px] overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 flex items-center justify-center font-bold">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-bold text-sm text-slate-900 dark:text-white">
                Gemini Reasoning Chat
              </span>
            </div>
            <span className="text-[10px] text-teal-600 font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 border border-teal-200">
              Context-Aware & Safe
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] p-4 rounded-2xl ${
                    m.role === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-200/60 dark:border-slate-700'
                  }`}
                >
                  <p className="whitespace-pre-line leading-relaxed">{m.content}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-2xl text-xs text-slate-500 animate-pulse">
                  Querying statistical engine...
                </div>
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="px-6 py-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto text-[11px]">
            <span className="text-slate-400 shrink-0">Suggestions:</span>
            {[
              "What is the average sales or score?",
              "Are there any outliers in this dataset?",
              "Which column has the highest correlation?",
              "Explain this dataset in simple English",
            ].map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(s)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask anything about this dataset..."
              className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white shadow-sm transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
