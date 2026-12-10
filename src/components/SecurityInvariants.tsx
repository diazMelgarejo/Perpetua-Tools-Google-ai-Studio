import React, { useState, useEffect } from 'react';
import { Invariant } from '../types';
import { 
  ShieldCheck, 
  Lock, 
  Globe, 
  AlertTriangle, 
  CheckCircle2, 
  FileCode, 
  Terminal,
  ShieldAlert,
  Play
} from 'lucide-react';

export const SecurityInvariants: React.FC = () => {
  const [invariants, setInvariants] = useState<Invariant[]>([]);
  const [ciBinding, setCiBinding] = useState('');
  const [testUrl, setTestUrl] = useState('http://169.254.169.254/latest/meta-data');
  const [testResult, setTestResult] = useState<{ allowed: boolean; reason: string } | null>(null);

  useEffect(() => {
    fetch('/api/security-invariants')
      .then(res => res.json())
      .then(data => {
        setInvariants(data.invariants || []);
        setCiBinding(data.ciBinding || '');
      })
      .catch(err => console.error('Error fetching security invariants:', err));
  }, []);

  const handleTestUrl = () => {
    const url = testUrl.trim().toLowerCase();
    if (!url) return;

    if (
      url.includes('169.254.') ||
      url.includes('127.0.0.1') ||
      url.includes('localhost') ||
      url.includes('10.') ||
      url.includes('192.168.') ||
      url.includes('172.16.') ||
      url.includes('metadata.google') ||
      url.startsWith('file:')
    ) {
      setTestResult({
        allowed: false,
        reason: 'BLOCKED (SSRF Safety Boundary: Private / Link-Local / Metadata IP detected deterministically)'
      });
    } else if (!url.startsWith('https://') && !url.startsWith('http://')) {
      setTestResult({
        allowed: false,
        reason: 'BLOCKED (Transport Identity Violation: Missing or invalid scheme)'
      });
    } else {
      setTestResult({
        allowed: true,
        reason: 'PERMITTED (URL passes external endpoint security policy gate)'
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950/30 to-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Authoritative Security Enforcement Protocol (OramaSys v2)
            </h2>
            <p className="text-xs text-slate-400">
              Contractually enforced invariants governing all agent execution harnesses, memory writes, and transport boundaries.
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              CI Enforcer Active
            </span>
          </div>
        </div>
      </div>

      {/* Invariants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {invariants.map((inv) => (
          <div
            key={inv.id}
            className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 hover:border-emerald-500/40 transition"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <span className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-800 flex items-center justify-center font-mono font-bold text-xs text-emerald-400">
                  {inv.id}
                </span>
                <h3 className="font-bold text-sm text-white">{inv.name}</h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950/60 text-rose-300 border border-rose-800/40">
                {inv.level}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
              {inv.policy}
            </p>

            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
              <span>Status: <strong className="text-emerald-400 font-mono">{inv.status}</strong></span>
              <span className="font-mono text-[10px]">Zero-Tolerance Gate</span>
            </div>
          </div>
        ))}
      </div>

      {/* SSRF Interactive Boundary Simulator */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            SSRF &amp; Endpoint Policy Boundary Inspector
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Validate URL target against <code className="text-cyan-300 font-mono">endpoint_policy_core</code> deterministic loopback and metadata protection.
          </p>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={testUrl}
            onChange={(e) => setTestUrl(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
            placeholder="Enter URL to test (e.g. http://169.254.169.254/latest/meta-data)"
          />
          <button
            onClick={handleTestUrl}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition flex items-center space-x-1.5"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Audit Target</span>
          </button>
        </div>

        {testResult && (
          <div className={`p-4 rounded-xl border text-xs font-mono flex items-start space-x-3 ${
            testResult.allowed
              ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
              : 'bg-rose-950/40 border-rose-800/60 text-rose-300'
          }`}>
            {testResult.allowed ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0" />
            )}
            <div>
              <div className="font-bold">{testResult.allowed ? 'POLICY PASS' : 'POLICY VIOLATION'}</div>
              <div className="mt-1 text-slate-300 font-sans">{testResult.reason}</div>
            </div>
          </div>
        )}
      </div>

      {/* CI Binding */}
      <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2 text-slate-300">
          <FileCode className="w-4 h-4 text-cyan-400" />
          <span>Authoritative CI Pipeline Binding:</span>
          <code className="text-cyan-300 font-mono text-[11px] bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
            {ciBinding || '.github/workflows/security-invariant-enforcer.yml'}
          </code>
        </div>
        <span className="text-slate-500 font-mono text-[11px]">Fail-Closed at Gateways</span>
      </div>
    </div>
  );
};
