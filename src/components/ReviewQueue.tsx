import React, { useState, useEffect } from 'react';
import { Candidate } from '../types';
import { 
  CheckCircle2, 
  XCircle, 
  Search, 
  Tag, 
  Calendar, 
  History, 
  Award,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  AlertCircle
} from 'lucide-react';

interface ReviewQueueProps {
  onCandidateGraduated?: () => void;
}

export const ReviewQueue: React.FC<ReviewQueueProps> = ({ onCandidateGraduated }) => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'staged' | 'graduated' | 'rejected'>('staged');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal states
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [actionType, setActionType] = useState<'graduate' | 'reject' | null>(null);
  const [actionText, setActionText] = useState('');
  const [actionSubmitting, setActionSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status: statusFilter,
        search,
        page: page.toString(),
        limit: '15'
      });
      const res = await fetch(`/api/candidates?${params}`);
      const data = await res.json();
      setCandidates(data.candidates || []);
      setTotalPages(data.totalPages || 1);
      setTotalCount(data.total || 0);
    } catch (err) {
      console.error('Error fetching candidates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, [statusFilter, page, search]);

  const handleOpenAction = (candidate: Candidate, type: 'graduate' | 'reject') => {
    setSelectedCandidate(candidate);
    setActionType(type);
    setActionText(type === 'graduate' ? candidate.rationale || '' : '');
  };

  const handleConfirmAction = async () => {
    if (!selectedCandidate || !actionType) return;
    setActionSubmitting(true);
    try {
      const endpoint = actionType === 'graduate' 
        ? `/api/candidates/${selectedCandidate.id}/graduate` 
        : `/api/candidates/${selectedCandidate.id}/reject`;
      
      const payload = actionType === 'graduate'
        ? { rationale: actionText, reviewer: 'operator' }
        : { reason: actionText, reviewer: 'operator' };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const resData = await res.json();
      if (res.ok) {
        setFeedbackMsg({
          type: 'success',
          text: `Candidate ${selectedCandidate.id} successfully ${actionType === 'graduate' ? 'graduated into lessons.jsonl' : 'rejected'}.`
        });
        setSelectedCandidate(null);
        setActionType(null);
        fetchCandidates();
        if (onCandidateGraduated) onCandidateGraduated();
      } else {
        setFeedbackMsg({ type: 'error', text: resData.error || 'Action failed' });
      }
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err.message });
    } finally {
      setActionSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-indigo-400" />
            Candidate Review Queue
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Host-agent review interface for patterns staged by the auto_dream cycle.
          </p>
        </div>

        {/* Filter pills */}
        <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => { setStatusFilter('staged'); setPage(1); }}
            className={`px-3 py-1.5 rounded-md font-medium transition ${
              statusFilter === 'staged'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Awaiting Review
          </button>
          <button
            onClick={() => { setStatusFilter('graduated'); setPage(1); }}
            className={`px-3 py-1.5 rounded-md font-medium transition ${
              statusFilter === 'graduated'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Graduated
          </button>
          <button
            onClick={() => { setStatusFilter('rejected'); setPage(1); }}
            className={`px-3 py-1.5 rounded-md font-medium transition ${
              statusFilter === 'rejected'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Rejected
          </button>
          <button
            onClick={() => { setStatusFilter('all'); setPage(1); }}
            className={`px-3 py-1.5 rounded-md font-medium transition ${
              statusFilter === 'all'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All
          </button>
        </div>
      </div>

      {/* Feedback Alert */}
      {feedbackMsg && (
        <div className={`p-3 rounded-lg border flex items-center justify-between text-xs ${
          feedbackMsg.type === 'success' 
            ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300' 
            : 'bg-rose-950/40 border-rose-800/60 text-rose-300'
        }`}>
          <span>{feedbackMsg.text}</span>
          <button onClick={() => setFeedbackMsg(null)} className="text-slate-400 hover:text-slate-200">
            &times;
          </button>
        </div>
      )}

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search candidates by claim, conditions, or ID..."
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
        />
      </div>

      {/* Candidate List */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs bg-slate-900/50 rounded-xl border border-slate-800">
            Scanning candidate directory and index...
          </div>
        ) : candidates.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs bg-slate-900/50 rounded-xl border border-slate-800">
            No candidates found matching the current criteria.
          </div>
        ) : (
          candidates.map((cand) => {
            const isStaged = cand.status === 'staged' || cand.status === 'provisional';
            const isGraduated = cand.status === 'accepted' || cand.status === 'graduated';
            const isRejected = cand.status === 'rejected';

            return (
              <div
                key={cand.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-5 transition space-y-3"
              >
                {/* Header row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2.5">
                    <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-800/40">
                      {cand.id}
                    </span>
                    {cand.key && (
                      <span className="text-[11px] font-mono text-slate-400">
                        {cand.key}
                      </span>
                    )}
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${
                      isGraduated
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : isStaged
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                    }`}>
                      {cand.status}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 text-[11px] text-slate-400">
                    {cand.cluster_size && (
                      <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300 font-mono">
                        cluster: {cand.cluster_size}
                      </span>
                    )}
                    {cand.canonical_salience && (
                      <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300 font-mono">
                        salience: {cand.canonical_salience}
                      </span>
                    )}
                    {(cand.staged_at || cand.accepted_at) && (
                      <span className="flex items-center gap-1 text-slate-400">
                        <Calendar className="w-3 h-3" />
                        {new Date(cand.accepted_at || cand.staged_at || '').toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Claim Statement */}
                <div className="text-sm font-medium text-slate-100 leading-relaxed bg-slate-950/60 p-3 rounded-lg border border-slate-800/70">
                  {cand.claim}
                </div>

                {/* Rationale / Notes */}
                {(cand.rationale || cand.rejection_reason) && (
                  <div className="text-xs text-slate-400 space-y-1">
                    <span className="font-semibold text-slate-300">
                      {isRejected ? 'Rejection Reason:' : 'Rationale / Proof:'}
                    </span>
                    <p className="italic text-slate-300 bg-slate-950/30 p-2 rounded border border-slate-800/40">
                      {cand.rationale || cand.rejection_reason}
                    </p>
                  </div>
                )}

                {/* Conditions Tags */}
                {cand.conditions && cand.conditions.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <Tag className="w-3 h-3 text-slate-500" />
                    {cand.conditions.map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/60"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/70 text-xs">
                  <div className="text-slate-400 text-[11px]">
                    {cand.reviewer && (
                      <span>Reviewer: <strong className="text-slate-300 font-mono">{cand.reviewer}</strong></span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {isStaged && (
                      <>
                        <button
                          onClick={() => handleOpenAction(cand, 'reject')}
                          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-rose-300 bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/50 transition font-medium"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                        <button
                          onClick={() => handleOpenAction(cand, 'graduate')}
                          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-emerald-300 bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-800/50 transition font-medium"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>Graduate (Accept)</span>
                        </button>
                      </>
                    )}
                    {isRejected && (
                      <button
                        onClick={() => handleOpenAction(cand, 'graduate')}
                        className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-indigo-300 bg-indigo-950/40 hover:bg-indigo-900/60 border border-indigo-800/50 transition"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Reconsider &amp; Graduate</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs">
          <span className="text-slate-400">
            Showing page <strong className="text-slate-200">{page}</strong> of <strong className="text-slate-200">{totalPages}</strong> ({totalCount} total)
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

      {/* Action Dialog Modal */}
      {selectedCandidate && actionType && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                {actionType === 'graduate' ? (
                  <>
                    <Award className="w-5 h-5 text-emerald-400" />
                    Graduate Candidate ({selectedCandidate.id})
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-400" />
                    Reject Candidate ({selectedCandidate.id})
                  </>
                )}
              </h3>
              <button
                onClick={() => { setSelectedCandidate(null); setActionType(null); }}
                className="text-slate-400 hover:text-white"
              >
                &times;
              </button>
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs text-slate-200">
              <strong>Claim:</strong> {selectedCandidate.claim}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">
                {actionType === 'graduate' ? 'Acceptance Rationale / Evidence:' : 'Rejection Reason:'}
              </label>
              <textarea
                rows={4}
                value={actionText}
                onChange={(e) => setActionText(e.target.value)}
                placeholder={
                  actionType === 'graduate'
                    ? 'Explain why this rule is verified, non-contradictory, and safe to graduate into semantic memory...'
                    : 'Explain reason for rejection (e.g. contradiction, path leak, invalid claim)...'
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => { setSelectedCandidate(null); setActionType(null); }}
                disabled={actionSubmitting}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                disabled={actionSubmitting}
                className={`px-4 py-2 rounded-lg text-xs font-bold text-white transition flex items-center space-x-1.5 ${
                  actionType === 'graduate'
                    ? 'bg-emerald-600 hover:bg-emerald-500'
                    : 'bg-rose-600 hover:bg-rose-500'
                }`}
              >
                <span>{actionType === 'graduate' ? 'Confirm Graduation' : 'Confirm Rejection'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
