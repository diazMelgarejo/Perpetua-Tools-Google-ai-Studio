import React, { useState, useEffect } from 'react';
import { EpisodicEntry } from '../types';
import { 
  Brain, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  PlusCircle, 
  Terminal,
  Calendar,
  Layers,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export const EpisodicLog: React.FC = () => {
  const [entries, setEntries] = useState<EpisodicEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [resultFilter, setResultFilter] = useState<'all' | 'success' | 'failure'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // New Reflection Modal states
  const [showReflectModal, setShowReflectModal] = useState(false);
  const [reflectSkill, setReflectSkill] = useState('perpetua-runtime');
  const [reflectAction, setReflectAction] = useState('');
  const [reflectResult, setReflectResult] = useState<'success' | 'failure'>('success');
  const [reflectDetail, setReflectDetail] = useState('');
  const [reflectReflection, setReflectReflection] = useState('');
  const [reflectSubmitting, setReflectSubmitting] = useState(false);

  const fetchEntries = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        result: resultFilter,
        search,
        page: page.toString(),
        limit: '20'
      });
      const res = await fetch(`/api/episodic?${params}`);
      const data = await res.json();
      setEntries(data.entries || []);
      setTotalPages(data.totalPages || 1);
      setTotalCount(data.total || 0);
    } catch (err) {
      console.error('Error fetching episodic entries:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, [resultFilter, page, search]);

  const handleReflectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectSkill || !reflectAction) return;
    setReflectSubmitting(true);
    try {
      const res = await fetch('/api/episodic/reflect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skill: reflectSkill,
          action: reflectAction,
          result: reflectResult,
          detail: reflectDetail,
          reflection: reflectReflection,
          importance: 8,
          pain_score: reflectResult === 'failure' ? 6 : 1
        })
      });
      if (res.ok) {
        setShowReflectModal(false);
        setReflectAction('');
        setReflectDetail('');
        setReflectReflection('');
        fetchEntries();
      }
    } catch (err) {
      alert('Failed to log reflection');
    } finally {
      setReflectSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Brain className="w-5 h-5 text-cyan-400" />
            Episodic Experience Log (AGENT_LEARNINGS)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Raw experience log capturing tool calls, pain scores, reflections, and incident postmortems.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => { setResultFilter('all'); setPage(1); }}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                resultFilter === 'all'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All
            </button>
            <button
              onClick={() => { setResultFilter('success'); setPage(1); }}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                resultFilter === 'success'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Success
            </button>
            <button
              onClick={() => { setResultFilter('failure'); setPage(1); }}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                resultFilter === 'failure'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Failures
            </button>
          </div>

          <button
            onClick={() => setShowReflectModal(true)}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition shadow-md shadow-cyan-600/20 active:scale-95"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reflect Memory</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search episodes by skill, action, detail, or reflection..."
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
        />
      </div>

      {/* Entries List */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs bg-slate-900/50 rounded-xl border border-slate-800">
            Streaming episodic logs...
          </div>
        ) : entries.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs bg-slate-900/50 rounded-xl border border-slate-800">
            No episodic entries found.
          </div>
        ) : (
          entries.map((entry, idx) => {
            const isSuccess = entry.result === 'success';
            return (
              <div
                key={idx}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition space-y-2.5"
              >
                {/* Meta bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40 text-[11px] font-semibold">
                      {entry.skill}
                    </span>
                    <span className="text-slate-400 font-mono text-[11px]">
                      &rarr; {entry.action}
                    </span>
                    <span className={`px-2 py-0.2 rounded text-[10px] uppercase font-bold border ${
                      isSuccess
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                      {entry.result}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 text-[11px] text-slate-500">
                    {entry.pain_score !== undefined && (
                      <span className={`font-mono ${entry.pain_score > 3 ? 'text-amber-400' : 'text-slate-400'}`}>
                        pain: {entry.pain_score}/10
                      </span>
                    )}
                    {entry.importance !== undefined && (
                      <span className="font-mono text-slate-400">
                        importance: {entry.importance}/10
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-slate-500 font-mono">
                      <Clock className="w-3 h-3" />
                      {entry.timestamp ? new Date(entry.timestamp).toLocaleString() : 'Recent'}
                    </span>
                  </div>
                </div>

                {/* Detail */}
                <div className="text-xs text-slate-200 bg-slate-950/70 p-3 rounded-lg border border-slate-800/80 leading-relaxed font-sans">
                  {entry.detail}
                </div>

                {/* Reflection */}
                {entry.reflection && (
                  <div className="text-[11px] text-slate-400 italic bg-slate-950/40 p-2.5 rounded border border-slate-800/40">
                    <strong className="text-slate-300 not-italic">Reflection:</strong> {entry.reflection}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs">
          <span className="text-slate-400">
            Page <strong className="text-white">{page}</strong> of <strong className="text-white">{totalPages}</strong> ({totalCount} total entries)
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPage(p => Math.max(p - 1, 1))}
              disabled={page <= 1}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-40 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage(p => Math.min(p + 1, totalPages))}
              disabled={page >= totalPages}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-40 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Reflect Modal */}
      {showReflectModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleReflectSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Brain className="w-5 h-5 text-cyan-400" />
                Log Episodic Reflection (memory_reflect.py)
              </h3>
              <button
                type="button"
                onClick={() => setShowReflectModal(false)}
                className="text-slate-400 hover:text-white"
              >
                &times;
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300 block">Skill</label>
                <input
                  type="text"
                  required
                  value={reflectSkill}
                  onChange={(e) => setReflectSkill(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300 block">Result</label>
                <select
                  value={reflectResult}
                  onChange={(e) => setReflectResult(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                >
                  <option value="success">Success</option>
                  <option value="failure">Failure</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 block">Action</label>
              <input
                type="text"
                required
                placeholder="e.g. tree-twin-verification, ssrf-gate-check"
                value={reflectAction}
                onChange={(e) => setReflectAction(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 block">Detail</label>
              <textarea
                rows={3}
                required
                placeholder="Specific description of the execution step and outcome..."
                value={reflectDetail}
                onChange={(e) => setReflectDetail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 block">Reflection (Pattern Learned)</label>
              <textarea
                rows={2}
                placeholder="Key insight or meta-learning..."
                value={reflectReflection}
                onChange={(e) => setReflectReflection(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowReflectModal(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={reflectSubmitting}
                className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-500 transition disabled:opacity-50"
              >
                {reflectSubmitting ? 'Recording...' : 'Record Episode'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
