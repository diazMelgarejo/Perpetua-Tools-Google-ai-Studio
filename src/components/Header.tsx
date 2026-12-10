import React from 'react';
import { 
  Activity, 
  Brain, 
  ShieldCheck, 
  CheckCircle2, 
  BookOpen, 
  Sliders, 
  Search, 
  RefreshCw,
  FolderGit2,
  Cpu
} from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  stagedCount: number;
  onRefresh: () => void;
  refreshing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  stagedCount,
  onRefresh,
  refreshing,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { 
      id: 'review', 
      label: 'Review Queue', 
      icon: CheckCircle2,
      badge: stagedCount > 0 ? stagedCount : undefined 
    },
    { id: 'recall', label: 'Lessons & Recall', icon: Search },
    { id: 'episodic', label: 'Episodic Log', icon: Brain },
    { id: 'skills', label: 'Skills Catalog', icon: Cpu },
    { id: 'docs', label: 'Knowledge & Docs', icon: BookOpen },
    { id: 'security', label: 'Invariants', icon: ShieldCheck },
  ];

  return (
    <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-0.5 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[7px] flex items-center justify-center">
                <Brain className="w-5 h-5 text-indigo-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-white">
                  Perpetua<span className="text-indigo-400">Tools</span>
                </span>
                <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  L2 Runtime
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Portable Brain &amp; Agent Infrastructure
              </p>
            </div>
          </div>

          {/* System status chips */}
          <div className="hidden lg:flex items-center space-x-3 text-xs">
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700/60 text-slate-300">
              <FolderGit2 className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-mono text-[11px]">diazMelgarejo/Perpetua-Tools</span>
            </div>
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-800/50 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="font-medium text-[11px]">Tri-Repo Lockstep Active</span>
            </div>
          </div>

          {/* Quick Refresh */}
          <div className="flex items-center space-x-2">
            <button
              onClick={onRefresh}
              disabled={refreshing}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 active:scale-95 transition border border-slate-700 disabled:opacity-50"
              title="Refresh State"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-indigo-400' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex space-x-1 overflow-x-auto no-scrollbar py-2 border-t border-slate-800/60 text-sm">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg font-medium text-xs whitespace-nowrap transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive
                        ? 'bg-white text-indigo-700'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
