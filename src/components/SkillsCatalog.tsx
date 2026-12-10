import React, { useState, useEffect } from 'react';
import { SkillItem } from '../types';
import { 
  Cpu, 
  Search, 
  FileText, 
  Database, 
  ExternalLink, 
  Check, 
  Shield, 
  Code,
  Layers,
  ChevronRight
} from 'lucide-react';

export const SkillsCatalog: React.FC = () => {
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(null);

  useEffect(() => {
    fetch('/api/skills')
      .then(res => res.json())
      .then(data => {
        setSkills(data.skills || []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching skills:', err);
        setLoading(false);
      });
  }, []);

  const filtered = skills.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-emerald-400" />
            Specialized Skills Catalog
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Modular behavioral protocols and tool interfaces for agent runtime harnesses.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <span className="px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/40 text-emerald-400 font-mono">
            {skills.length} Loaded Skills
          </span>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter skills by name or capability description..."
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
        />
      </div>

      {/* Grid of Skills */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full p-12 text-center text-slate-400 text-xs bg-slate-900/50 rounded-xl border border-slate-800">
            Reading skill manifests and definitions...
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-400 text-xs bg-slate-900/50 rounded-xl border border-slate-800">
            No skills found matching "{search}".
          </div>
        ) : (
          filtered.map((skill) => (
            <div
              key={skill.name}
              onClick={() => setSelectedSkill(skill)}
              className="bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-xl p-5 cursor-pointer transition flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-950/70 border border-emerald-800/60 flex items-center justify-center text-emerald-400">
                      <Code className="w-3.5 h-3.5" />
                    </div>
                    <h3 className="font-mono font-bold text-sm text-white group-hover:text-emerald-300 transition">
                      {skill.name}
                    </h3>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition" />
                </div>

                <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                  {skill.description || 'Specialized multi-agent domain skill module.'}
                </p>
              </div>

              <div className="pt-4 mt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span className="truncate max-w-[180px]">{skill.path}</span>
                {skill.hasKnowledge && (
                  <span className="px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800/40 text-[9px]">
                    +Knowledge
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Skill Modal */}
      {selectedSkill && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-950 border border-emerald-800 flex items-center justify-center text-emerald-400">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-mono font-bold text-base text-white">
                    {selectedSkill.name}
                  </h3>
                  <span className="font-mono text-[11px] text-slate-400">
                    {selectedSkill.path}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedSkill(null)}
                className="text-slate-400 hover:text-white text-lg p-1"
              >
                &times;
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs font-mono">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-slate-300 font-sans text-xs">
                <strong>Description:</strong> {selectedSkill.description}
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 uppercase text-[10px] tracking-wider font-sans font-bold">
                  SKILL.md Source Definition:
                </span>
                <pre className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-slate-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                  {selectedSkill.fullContent || 'No raw content available.'}
                </pre>
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex justify-end">
              <button
                onClick={() => setSelectedSkill(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium transition"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
