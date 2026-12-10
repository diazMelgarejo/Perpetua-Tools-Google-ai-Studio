import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { ReviewQueue } from './components/ReviewQueue';
import { LessonsRecall } from './components/LessonsRecall';
import { EpisodicLog } from './components/EpisodicLog';
import { SkillsCatalog } from './components/SkillsCatalog';
import { KnowledgeDocs } from './components/KnowledgeDocs';
import { SecurityInvariants } from './components/SecurityInvariants';
import { DashboardData } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/dashboard');
      if (res.ok) {
        const data = await res.json();
        setDashboardData(data);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        stagedCount={dashboardData?.candidates.staged || 0}
        onRefresh={fetchDashboardData}
        refreshing={refreshing}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <Dashboard data={dashboardData} onNavigate={setActiveTab} />
        )}

        {activeTab === 'review' && (
          <ReviewQueue onCandidateGraduated={fetchDashboardData} />
        )}

        {activeTab === 'recall' && (
          <LessonsRecall onLessonAdded={fetchDashboardData} />
        )}

        {activeTab === 'episodic' && (
          <EpisodicLog />
        )}

        {activeTab === 'skills' && (
          <SkillsCatalog />
        )}

        {activeTab === 'docs' && (
          <KnowledgeDocs />
        )}

        {activeTab === 'security' && (
          <SecurityInvariants />
        )}
      </main>

      <footer className="border-t border-slate-900 bg-slate-950/80 text-xs text-slate-500 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-slate-400">Perpetua-Tools</span>
            <span>·</span>
            <span>Portable Brain &amp; Agent Infrastructure (OramaSys v2)</span>
          </div>
          <div className="flex items-center space-x-4 font-mono text-[11px]">
            <span>Port 3000 (0.0.0.0)</span>
            <span>·</span>
            <span className="text-emerald-400">SSRF &amp; Auth Hardened</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
