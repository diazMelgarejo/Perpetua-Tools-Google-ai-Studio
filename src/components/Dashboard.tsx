import React from 'react';
import { DashboardData } from '../types';
import { 
  Database, 
  Lightbulb, 
  CheckCircle, 
  Cpu, 
  AlertTriangle, 
  ShieldCheck, 
  Layers,
  ArrowRight,
  TrendingUp,
  Terminal,
  Activity
} from 'lucide-react';

interface DashboardProps {
  data: DashboardData | null;
  onNavigate: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ data, onNavigate }) => {
  if (!data) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-400">
        <Activity className="w-6 h-6 animate-spin text-indigo-400 mr-2" />
        Loading agent infrastructure state...
      </div>
    );
  }

  const { episodic, lessons, candidates, skills, system } = data;
  const maxActivity = Math.max(...episodic.dailyActivity.map(d => d.count), 1);

  return (
    <div className="space-y-6">
      {/* Top Banner / Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-full bg-gradient-to-l from-indigo-500/5 to-transparent pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/50"></span>
              <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                Agent Infrastructure Studio
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-normal">
                  v{system.version}
                </span>
              </h1>
            </div>
            <p className="text-sm text-slate-400">
              Portable Brain active · Synchronized with OramaSys and AlphaClaw
            </p>
          </div>

          <div className="flex items-center space-x-3 text-xs">
            <button
              onClick={() => onNavigate('review')}
              className="flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition shadow-md shadow-indigo-600/30 active:scale-95"
            >
              <span>Review Queue</span>
              {candidates.staged > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-bold text-[10px]">
                  {candidates.staged}
                </span>
              )}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigate('recall')}
              className="flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium transition border border-slate-700 active:scale-95"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              <span>Recall / Teach</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Core Panels (Inspired by show.py) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Panel 1: Memory */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-cyan-500/40 transition group">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Database className="w-4 h-4 text-cyan-400" />
                <h3 className="font-semibold text-sm text-white">MEMORY</h3>
              </div>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
                EPISODIC
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Total Episodes</span>
                <span className="font-mono font-bold text-white text-sm">{episodic.count.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Failures (14d)</span>
                <span className={`font-mono font-bold ${episodic.failures14d > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {episodic.failures14d} {episodic.failures14d === 0 ? '✓' : '⚠'}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Last Dream Cycle</span>
                <span className="text-slate-300 font-mono text-[11px]">
                  {episodic.latest ? new Date(episodic.latest).toLocaleDateString() : 'Active'}
                </span>
              </div>
            </div>

            {/* Sparkline mini-graph */}
            <div className="pt-2">
              <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                <span>14-day Activity</span>
                <span className="font-mono text-cyan-400">{episodic.dailyActivity.reduce((acc, curr) => acc + curr.count, 0)} events</span>
              </div>
              <div className="flex items-end h-8 gap-1 pt-1">
                {episodic.dailyActivity.map((day, idx) => {
                  const heightPercent = Math.max((day.count / maxActivity) * 100, 8);
                  return (
                    <div 
                      key={idx} 
                      className="flex-1 bg-cyan-500/20 hover:bg-cyan-400 rounded-t transition-all relative group/bar"
                      style={{ height: `${heightPercent}%` }}
                      title={`${day.date}: ${day.count} episodes`}
                    >
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-1.5 py-0.5 bg-slate-800 text-[10px] text-white rounded opacity-0 group-hover/bar:opacity-100 pointer-events-none whitespace-nowrap z-10 font-mono">
                        {day.count}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('episodic')}
            className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-cyan-400 hover:text-cyan-300 flex items-center justify-between"
          >
            <span>Inspect experience logs</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
          </button>
        </div>

        {/* Panel 2: Lessons */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-indigo-500/40 transition group">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Lightbulb className="w-4 h-4 text-indigo-400" />
                <h3 className="font-semibold text-sm text-white">LESSONS</h3>
              </div>
              <span className="text-[10px] font-mono text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-800/40">
                SEMANTIC
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Accepted Rules</span>
                <span className="font-mono font-bold text-emerald-400 text-sm">{lessons.accepted.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Provisional</span>
                <span className="font-mono font-bold text-amber-400">{lessons.provisional}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Total Seed &amp; Rules</span>
                <span className="font-mono font-bold text-white">{lessons.total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Render Source</span>
                <span className="text-slate-300 font-mono text-[11px]">lessons.jsonl</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 italic">
              "Never hand-edit LESSONS.md — rendered from lessons.jsonl via graduate.py."
            </p>
          </div>

          <button
            onClick={() => onNavigate('recall')}
            className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-indigo-400 hover:text-indigo-300 flex items-center justify-between"
          >
            <span>Query &amp; Recall lessons</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
          </button>
        </div>

        {/* Panel 3: Candidates */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-amber-500/40 transition group">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-amber-400" />
                <h3 className="font-semibold text-sm text-white">CANDIDATES</h3>
              </div>
              <span className="text-[10px] font-mono text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40">
                LIFECYCLE
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Staged (Pending)</span>
                <span className="font-mono font-bold text-amber-400 text-sm">
                  {candidates.staged} {candidates.staged > 0 ? '●' : '○'}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Graduated</span>
                <span className="font-mono font-bold text-emerald-400">{candidates.graduated} ✓</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Rejected</span>
                <span className="font-mono font-bold text-rose-400">{candidates.rejected} ✗</span>
              </div>
            </div>

            {/* Lifecycle Distribution Bar */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Distribution</span>
                <span className="font-mono text-slate-300">{candidates.total} total</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 flex overflow-hidden">
                <div 
                  className="bg-emerald-500" 
                  style={{ width: `${(candidates.graduated / Math.max(candidates.total, 1)) * 100}%` }}
                  title={`Graduated: ${candidates.graduated}`}
                />
                <div 
                  className="bg-amber-500" 
                  style={{ width: `${(candidates.staged / Math.max(candidates.total, 1)) * 100}%` }}
                  title={`Staged: ${candidates.staged}`}
                />
                <div 
                  className="bg-rose-500" 
                  style={{ width: `${(candidates.rejected / Math.max(candidates.total, 1)) * 100}%` }}
                  title={`Rejected: ${candidates.rejected}`}
                />
              </div>
              <div className="flex justify-between text-[9px] text-slate-500 pt-0.5">
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Graduated</span>
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Staged</span>
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Rejected</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('review')}
            className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-amber-400 hover:text-amber-300 flex items-center justify-between"
          >
            <span>Open Review Queue</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
          </button>
        </div>

        {/* Panel 4: Skills */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-emerald-500/40 transition group">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-emerald-400" />
                <h3 className="font-semibold text-sm text-white">SKILLS</h3>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                HARNESS
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Specialized Skills</span>
                <span className="font-mono font-bold text-cyan-400 text-sm">{skills.folderCount || skills.manifestCount}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Health Status</span>
                <span className="font-mono font-bold text-emerald-400">All Operational ✓</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
                <span className="text-slate-400">Security Gate</span>
                <span className="font-mono font-bold text-emerald-400">{system.invariants} Invariants</span>
              </div>
            </div>

            <div className="pt-1">
              <span className="text-[11px] text-slate-500 block mb-1.5">Loaded Modules:</span>
              <div className="flex flex-wrap gap-1">
                {skills.names.slice(0, 6).map((name, i) => (
                  <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                    {name}
                  </span>
                ))}
                {skills.names.length > 6 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800/50 text-slate-500 font-mono">
                    +{skills.names.length - 6} more
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('skills')}
            className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-emerald-400 hover:text-emerald-300 flex items-center justify-between"
          >
            <span>Explore skills catalog</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
          </button>
        </div>
      </div>

      {/* Cross-Repo Architecture & Protocols */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <h3 className="font-semibold text-sm text-white">Tri-Repo Lockstep Architecture</h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">OramaSys v2 Ecosystem</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="p-3.5 rounded-lg bg-slate-950/70 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300">AlphaClaw</span>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-1.5 py-0.2 rounded border border-cyan-800/50">L1 Infra</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Hardware profiles, network watch, system sandboxes, daemon coordination.
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-indigo-950/30 border border-indigo-800/50 space-y-1.5 relative">
              <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-300">Perpetua-Tools</span>
                <span className="text-[10px] font-mono text-indigo-300 bg-indigo-900/60 px-1.5 py-0.2 rounded border border-indigo-700/60">L2 State</span>
              </div>
              <p className="text-[11px] text-slate-300">
                Runtime execution, portable memory, lessons engine, and candidates review.
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-950/70 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300">OramaSys</span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-1.5 py-0.2 rounded border border-emerald-800/50">L3 Planning</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Stateless methodology, AFRP gates, PR synthesizers, and merge protocols.
              </p>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2 text-slate-300">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <span className="font-mono text-slate-400">CLI equivalents:</span>
              <code className="text-cyan-300 font-mono text-[11px]">.agent/tools/show.py</code>
              <span className="text-slate-600">·</span>
              <code className="text-indigo-300 font-mono text-[11px]">.agent/tools/recall.py</code>
              <span className="text-slate-600">·</span>
              <code className="text-amber-300 font-mono text-[11px]">.agent/tools/learn.py</code>
            </div>
          </div>
        </div>

        {/* Security Summary Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <h3 className="font-semibold text-sm text-white">Security Invariants</h3>
              </div>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                5 Active
              </span>
            </div>

            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-start space-x-2">
                <span className="text-emerald-400 font-mono mt-0.5">1.</span>
                <span>SSRF Safety Boundary (endpoint_policy_core)</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-emerald-400 font-mono mt-0.5">2.</span>
                <span>Auth Safety (0600 token isolation)</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-emerald-400 font-mono mt-0.5">3.</span>
                <span>Transport Identity (No scheme downgrade)</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-emerald-400 font-mono mt-0.5">4.</span>
                <span>Rendering Safety (Strict HTML escaping)</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-emerald-400 font-mono mt-0.5">5.</span>
                <span>Cross-Repo Consistency Enforcement</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => onNavigate('security')}
            className="pt-3 border-t border-slate-800/80 text-xs text-emerald-400 hover:text-emerald-300 flex items-center justify-between"
          >
            <span>View security protocols</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
