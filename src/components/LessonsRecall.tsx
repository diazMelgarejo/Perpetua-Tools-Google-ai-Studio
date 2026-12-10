import React, { useState, useEffect } from 'react';
import { Lesson } from '../types';
import { 
  Search, 
  Lightbulb, 
  PlusCircle, 
  Tag, 
  Calendar, 
  Sparkles, 
  BookMarked,
  Filter,
  Check,
  ChevronLeft,
  ChevronRight,
  TrendingUp
} from 'lucide-react';

interface LessonsRecallProps {
  onLessonAdded?: () => void;
}

export const LessonsRecall: React.FC<LessonsRecallProps> = ({ onLessonAdded }) => {
  // Mode: 'recall' (intent search) vs 'browse' (all lessons) vs 'learn' (teach form)
  const [activeMode, setActiveMode] = useState<'recall' | 'browse' | 'learn'>('recall');

  // Recall states
  const [recallQuery, setRecallQuery] = useState('merge conflict resolution');
  const [recallResults, setRecallResults] = useState<Lesson[]>([]);
  const [recallLoading, setRecallLoading] = useState(false);

  // Browse states
  const [browseLessons, setBrowseLessons] = useState<Lesson[]>([]);
  const [browseLoading, setBrowseLoading] = useState(false);
  const [browseSearch, setBrowseSearch] = useState('');
  const [browsePage, setBrowsePage] = useState(1);
  const [browseTotalPages, setBrowseTotalPages] = useState(1);
  const [browseTotal, setBrowseTotal] = useState(0);

  // Teach Agent Form states
  const [newClaim, setNewClaim] = useState('');
  const [newRationale, setNewRationale] = useState('');
  const [newConditions, setNewConditions] = useState('');
  const [newCategory, setNewCategory] = useState('architecture');
  const [submittingLearn, setSubmittingLearn] = useState(false);
  const [learnSuccess, setLearnSuccess] = useState<string | null>(null);

  // Perform Recall Search (recall.py)
  const handleRecall = async (q: string) => {
    if (!q.trim()) return;
    setRecallLoading(true);
    try {
      const res = await fetch(`/api/recall?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setRecallResults(data.results || []);
    } catch (err) {
      console.error('Error recalling lessons:', err);
    } finally {
      setRecallLoading(false);
    }
  };

  useEffect(() => {
    if (activeMode === 'recall') {
      handleRecall(recallQuery);
    } else if (activeMode === 'browse') {
      fetchBrowseLessons();
    }
  }, [activeMode, browsePage, browseSearch]);

  const fetchBrowseLessons = async () => {
    setBrowseLoading(true);
    try {
      const params = new URLSearchParams({
        search: browseSearch,
        page: browsePage.toString(),
        limit: '20'
      });
      const res = await fetch(`/api/lessons?${params}`);
      const data = await res.json();
      setBrowseLessons(data.lessons || []);
      setBrowseTotalPages(data.totalPages || 1);
      setBrowseTotal(data.total || 0);
    } catch (err) {
      console.error('Error fetching lessons:', err);
    } finally {
      setBrowseLoading(false);
    }
  };

  // Submit new lesson (learn.py)
  const handleLearnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClaim.trim()) return;
    setSubmittingLearn(true);
    setLearnSuccess(null);
    try {
      const res = await fetch('/api/lessons/learn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claim: newClaim,
          rationale: newRationale,
          conditions: newConditions.split(/[\s,]+/).filter(Boolean),
          category: newCategory
        })
      });
      const data = await res.json();
      if (res.ok) {
        setLearnSuccess(`Lesson ${data.lesson.id} successfully staged and auto-graduated!`);
        setNewClaim('');
        setNewRationale('');
        setNewConditions('');
        if (onLessonAdded) onLessonAdded();
      }
    } catch (err: any) {
      alert(`Error teaching agent: ${err.message}`);
    } finally {
      setSubmittingLearn(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-400" />
            Semantic Memory &amp; Lessons Engine
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            CLI tools: <code className="text-cyan-300 font-mono">recall.py</code> (surface relevant rules) &amp; <code className="text-amber-300 font-mono">learn.py</code> (teach new patterns).
          </p>
        </div>

        <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => setActiveMode('recall')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md font-medium transition ${
              activeMode === 'recall'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Recall Intent</span>
          </button>
          <button
            onClick={() => setActiveMode('browse')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md font-medium transition ${
              activeMode === 'browse'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5" />
            <span>Browse All (1,200+)</span>
          </button>
          <button
            onClick={() => setActiveMode('learn')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md font-medium transition ${
              activeMode === 'learn'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Teach Agent</span>
          </button>
        </div>
      </div>

      {/* Mode 1: Recall Intent (recall.py) */}
      {activeMode === 'recall' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <label className="text-xs font-semibold text-slate-300 block">
              What are you about to do? (Simulate recall.py before refactor, migration, or debug)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={recallQuery}
                  onChange={(e) => setRecallQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleRecall(recallQuery)}
                  placeholder="e.g. merge conflict, path hygiene, ssrf check, hardware affinity, gbrain sync..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
                />
              </div>
              <button
                onClick={() => handleRecall(recallQuery)}
                disabled={recallLoading}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition disabled:opacity-50 flex items-center space-x-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Recall Rules</span>
              </button>
            </div>

            {/* Quick Intent presets */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-slate-400">
              <span className="text-slate-500">Quick Intents:</span>
              {[
                'merge conflict resolution',
                'workstation path hygiene',
                'ssrf endpoint policy',
                'hardware model affinity',
                'never force push',
                'node_modules untracked'
              ].map((preset) => (
                <button
                  key={preset}
                  onClick={() => { setRecallQuery(preset); handleRecall(preset); }}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/60 font-mono text-[10px] transition"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Results list */}
          <div className="space-y-3">
            {recallLoading ? (
              <div className="p-12 text-center text-slate-400 text-xs bg-slate-900/50 rounded-xl border border-slate-800">
                Scoring graduated lessons for intent alignment...
              </div>
            ) : recallResults.length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-xs bg-slate-900/50 rounded-xl border border-slate-800">
                No lessons matched this specific intent. Try broader keywords like "merge", "git", "path", or "policy".
              </div>
            ) : (
              recallResults.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-xl p-5 transition space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-950/70 px-2 py-0.5 rounded border border-indigo-800/50">
                        {item.id}
                      </span>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {item.status}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 text-xs">
                      {item.score !== undefined && (
                        <span className="flex items-center gap-1 font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40 text-[11px]">
                          <TrendingUp className="w-3 h-3" />
                          Match Score: {item.score}
                        </span>
                      )}
                      {item.accepted_at && (
                        <span className="text-slate-500 text-[11px]">
                          {new Date(item.accepted_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-sm text-slate-100 font-medium bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 leading-relaxed">
                    {item.claim}
                  </div>

                  {item.rationale && (
                    <div className="text-xs text-slate-300 italic bg-slate-950/30 p-2.5 rounded border border-slate-800/40">
                      <strong>Rationale:</strong> {item.rationale}
                    </div>
                  )}

                  {item.conditions && item.conditions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.conditions.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/50"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Mode 2: Browse All Lessons */}
      {activeMode === 'browse' && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={browseSearch}
              onChange={(e) => { setBrowseSearch(e.target.value); setBrowsePage(1); }}
              placeholder="Search across all 1,200+ lessons by rule claim, rationale, or tags..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          <div className="space-y-3">
            {browseLoading ? (
              <div className="p-12 text-center text-slate-400 text-xs bg-slate-900/50 rounded-xl border border-slate-800">
                Loading lesson repository...
              </div>
            ) : browseLessons.map((item) => (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-bold text-indigo-400">
                      {item.id}
                    </span>
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {item.status}
                    </span>
                  </div>
                  {item.accepted_at && (
                    <span className="text-[11px] text-slate-500">
                      {new Date(item.accepted_at).toLocaleDateString()}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-200 leading-relaxed font-medium">
                  {item.claim}
                </p>

                {item.rationale && (
                  <p className="text-[11px] text-slate-400 italic bg-slate-950/40 p-2 rounded">
                    {item.rationale}
                  </p>
                )}

                {item.conditions && item.conditions.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {item.conditions.slice(0, 8).map((c, i) => (
                      <span key={i} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                        {c}
                      </span>
                    ))}
                    {item.conditions.length > 8 && (
                      <span className="text-[9px] text-slate-500 font-mono">
                        +{item.conditions.length - 8}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {browseTotalPages > 1 && (
            <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs">
              <span className="text-slate-400">
                Page <strong className="text-white">{browsePage}</strong> of <strong className="text-white">{browseTotalPages}</strong> ({browseTotal} total lessons)
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setBrowsePage(p => Math.max(p - 1, 1))}
                  disabled={browsePage <= 1}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-40 transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setBrowsePage(p => Math.min(p + 1, browseTotalPages))}
                  disabled={browsePage >= browseTotalPages}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-40 transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mode 3: Teach Agent Form (learn.py) */}
      {activeMode === 'learn' && (
        <form onSubmit={handleLearnSubmit} className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 max-w-2xl">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-amber-400" />
              Teach Agent a New Rule (learn.py)
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Encodes a verified invariant directly into candidate staging and semantic memory.
            </p>
          </div>

          {learnSuccess && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-lg text-emerald-300 text-xs flex items-center space-x-2">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>{learnSuccess}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 block">
              Rule Claim (Invariant / Directive) *
            </label>
            <textarea
              rows={3}
              required
              value={newClaim}
              onChange={(e) => setNewClaim(e.target.value)}
              placeholder="e.g. Always check origin/main tree twin before editing memory files; never assume branch freshness from ahead/behind counts."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 block">
              Rationale / Incident Proof *
            </label>
            <textarea
              rows={3}
              required
              value={newRationale}
              onChange={(e) => setNewRationale(e.target.value)}
              placeholder="Why this rule exists, incident context, or verified proof..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">
                Trigger Conditions / Tags
              </label>
              <input
                type="text"
                value={newConditions}
                onChange={(e) => setNewConditions(e.target.value)}
                placeholder="git, origin, tree-twin, stale-branch"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">
                Category
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 transition"
              >
                <option value="architecture">Architecture</option>
                <option value="opsec">OpSec &amp; Security</option>
                <option value="hygiene">Path Hygiene</option>
                <option value="hardware">Hardware Affinity</option>
                <option value="git">Git &amp; Merge</option>
                <option value="harness">Agent Harness</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={submittingLearn}
              className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs transition disabled:opacity-50 shadow-md shadow-amber-600/30 flex items-center space-x-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{submittingLearn ? 'Teaching Agent...' : 'Enshrine Lesson (learn.py)'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
