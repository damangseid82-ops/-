import React, { useState } from 'react';
import { MailItem } from '../types';
import { BarChart3, TrendingUp, Inbox, FileSpreadsheet, AlertCircle, Database, ShieldCheck, Zap } from 'lucide-react';

interface OverviewProps {
  mails: MailItem[];
  onNavigateToList: (filterStatus?: string) => void;
  onNavigateToRegister: (direction: 'arrivee' | 'depart') => void;
}

export default function Overview({ mails, onNavigateToList, onNavigateToRegister }: OverviewProps) {
  const [loadSimulationActive, setLoadSimulationActive] = useState(false);
  const [simulatedMetrics, setSimulatedMetrics] = useState<{ latency: number, requestsPerSec: number, dbStatus: 'Optimal' | 'Spike' }>({
    latency: 18,
    requestsPerSec: 124,
    dbStatus: 'Optimal'
  });

  // Calculate statistics
  const totalCount = mails.length;
  const arrivals = mails.filter(m => m.direction === 'arrivee');
  const departures = mails.filter(m => m.direction === 'depart');
  const urgentMails = mails.filter(m => m.priority === 'urgent');
  const criticalCount = mails.filter(m => m.priority === 'urgent' && m.status !== 'traite').length;
  
  // Status counts
  const registeredCount = mails.filter(m => m.status === 'enregistre').length;
  const inProgressCount = mails.filter(m => m.status === 'en_cours').length;
  const distributedCount = mails.filter(m => m.status === 'distribue').length;
  const completedCount = mails.filter(m => m.status === 'traite').length;
  const archivedCount = mails.filter(m => m.status === 'archive').length;

  // GDPR Metrics
  const piiDocuments = mails.filter(m => m.containsPii);
  const confidentialDocuments = mails.filter(m => m.securityClassification === 'confidentiel');

  // Trigger high charge simulation with a microservices load test
  const handleLoadSimulation = () => {
    setLoadSimulationActive(true);
    // Simulate API microservices auto-balancing metrics
    const interval = setInterval(() => {
      setSimulatedMetrics({
        latency: Math.floor(12 + Math.random() * 8), // Maintains extremely low response time (12-20ms) under heavy load
        requestsPerSec: Math.floor(1400 + Math.random() * 300), // Simulates 1400-1700 req/sec
        dbStatus: 'Optimal'
      });
    }, 400);

    setTimeout(() => {
      clearInterval(interval);
      setLoadSimulationActive(false);
      setSimulatedMetrics({
        latency: 18,
        requestsPerSec: 124,
        dbStatus: 'Optimal'
      });
    }, 5000);
  };

  return (
    <div id="overview-component" className="space-y-6">
      
      {/* High-Level Welcome and High load response indicator */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            Tableau de Bord Analytique
          </h2>
          <p className="text-xs text-slate-500">
            Indicateurs de performance des flux de courriers et conformité GDPR en temps réel.
          </p>
        </div>
        
        {/* Responsive Performance Benchmarker */}
        <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Zap className={`h-5 w-5 ${loadSimulationActive ? 'animate-bounce' : ''}`} />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs font-semibold text-slate-800">
                {simulatedMetrics.latency} ms
              </span>
              <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <p className="text-[10px] text-slate-400">
              {loadSimulationActive 
                ? `Test charge : ${simulatedMetrics.requestsPerSec} req/s` 
                : "Microservices optimal"
              }
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadSimulation}
            disabled={loadSimulationActive}
            className={`cursor-pointer rounded-md bg-slate-900 px-2 py-1 text-[10px] font-semibold text-white transition-all hover:bg-slate-800 disabled:bg-slate-300`}
          >
            {loadSimulationActive ? "Simulation..." : "Tester charge"}
          </button>
        </div>
      </div>

      {/* Statistics Bento Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        
        {/* Arrivals Card */}
        <div 
          onClick={() => onNavigateToList()}
          className="group relative cursor-pointer overflow-hidden rounded-xl border border-slate-100 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-indigo-100 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Courriers Arrivée</span>
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600 transition-colors group-hover:bg-indigo-100">
              <Inbox className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-sans text-3xl font-semibold tracking-tight text-slate-900">{arrivals.length}</span>
            <span className="inline-flex items-center rounded-sm bg-indigo-50 px-1 py-0.5 font-mono text-[9px] font-bold text-indigo-700">
              +{arrivals.filter(m => {
                const diff = Date.now() - new Date(m.createdAt).getTime();
                return diff < 86400000;
              }).length} récents
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Courriers entrants enregistrés physiques et numériques.</p>
        </div>

        {/* Departures Card */}
        <div 
          onClick={() => onNavigateToList()}
          className="group relative cursor-pointer overflow-hidden rounded-xl border border-slate-100 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-sky-100 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Courriers Départ</span>
            <div className="rounded-lg bg-sky-50 p-2 text-sky-600 transition-colors group-hover:bg-sky-100">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-sans text-3xl font-semibold tracking-tight text-slate-900">{departures.length}</span>
            <span className="inline-flex items-center rounded-sm bg-sky-50 px-1 py-0.5 font-mono text-[9px] font-bold text-sky-700">
              Total géré
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Recommandés, plis, contrats envoyés et archivés.</p>
        </div>

        {/* Urgent Alert Banner */}
        <div 
          onClick={() => onNavigateToList()}
          className="group relative cursor-pointer overflow-hidden rounded-xl border border-amber-100 bg-gradient-to-br from-amber-50/50 to-white p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-amber-700">Traitement Urgent</span>
            <div className="rounded-lg bg-amber-100 p-2 text-amber-800 transition-colors group-hover:bg-amber-200">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-sans text-3xl font-semibold tracking-tight text-amber-900">{criticalCount}</span>
            <span className="inline-flex items-center rounded-sm bg-amber-200 px-1 py-0.5 font-mono text-[9px] font-bold text-amber-900">
              En attente
            </span>
          </div>
          <p className="mt-1 text-[11px] text-amber-700">Plis sensibles nécessitant attention immédiate.</p>
        </div>

        {/* Protection RGPD status */}
        <div className="group relative overflow-hidden rounded-xl border border-emerald-100 bg-gradient-to-br from-emerald-50/50 to-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-800">Conformité RGPD / DPO</span>
            <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-sans text-3xl font-semibold tracking-tight text-emerald-950">100%</span>
            <span className="inline-flex items-center rounded-sm bg-emerald-200 px-1  py-0.5 font-mono text-[9px] font-bold text-emerald-900">
              Audit Actif
            </span>
          </div>
          <p className="mt-1 text-[11px] text-emerald-700">
            {piiDocuments.length} plis contiennent du PII. Registre sécurisé.
          </p>
        </div>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        
        {/* SVG Flow Breakdown Chart */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-gray-50">
            <div>
              <h3 className="text-xs font-semibold text-slate-800 uppercase tracking-wider">
                Distribution Statut Réel
              </h3>
              <p className="text-[10px] text-slate-400">Total documents par étape du parcours de distribution</p>
            </div>
            <BarChart3 className="h-4 w-4 text-slate-400" />
          </div>

          <div className="mt-6 space-y-4">
            {/* Registered Bar */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600">Enregistré (Physique ou PDF)</span>
                <span className="font-semibold text-slate-900">{registeredCount} ({Math.round(registeredCount / (totalCount || 1) * 100)}%)</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-slate-400 transition-all duration-500" style={{ width: `${(registeredCount / (totalCount || 1)) * 100}%` }} />
              </div>
            </div>

            {/* In Progress Bar */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600">En cours de traitement / RH / Achats</span>
                <span className="font-semibold text-slate-900">{inProgressCount} ({Math.round(inProgressCount / (totalCount || 1) * 100)}%)</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${(inProgressCount / (totalCount || 1)) * 100}%` }} />
              </div>
            </div>

            {/* Distributed Bar */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600">Remis au service destinataire</span>
                <span className="font-semibold text-slate-900">{distributedCount} ({Math.round(distributedCount / (totalCount || 1) * 100)}%)</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-sky-500 transition-all duration-500" style={{ width: `${(distributedCount / (totalCount || 1)) * 100}%` }} />
              </div>
            </div>

            {/* Treated Bar */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600">Traité avec accusé réception / Clos</span>
                <span className="font-semibold text-slate-900">{completedCount} ({Math.round(completedCount / (totalCount || 1) * 100)}%)</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${(completedCount / (totalCount || 1)) * 100}%` }} />
              </div>
            </div>

            {/* Archived Bar */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600">Archivage sécurisé / Scellé</span>
                <span className="font-semibold text-slate-900">{archivedCount} ({Math.round(archivedCount / (totalCount || 1) * 100)}%)</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-violet-600 transition-all duration-500" style={{ width: `${(archivedCount / (totalCount || 1)) * 100}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Flow Visualizer SVG Representation */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-gray-50">
            <div>
              <h3 className="text-xs font-semibold text-slate-800 uppercase tracking-wider">
                Volume de Courrier Hebdomadaire
              </h3>
              <p className="text-[10px] text-slate-400">Rapport des vagues d'arrivées vs départs (simulation microservice)</p>
            </div>
            <TrendingUp className="h-4 w-4 text-slate-400" />
          </div>

          <div className="mt-6 flex flex-col justify-between h-[200px]">
            {/* Custom Interactive SVG Graph showing data peaks */}
            <svg viewBox="0 0 400 160" className="w-full">
              <defs>
                <linearGradient id="gradArrivee" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="gradDepart" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              
              {/* Grid Lines */}
              <line x1="0" y1="120" x2="400" y2="120" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="80" x2="400" y2="80" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="40" x2="400" y2="40" stroke="#f1f5f9" strokeWidth="1" />
              
              {/* Arrivees Curve */}
              <path d="M 10 110 Q 75 40 140 85 T 270 30 T 400 60 L 400 130 L 0 130 Z" fill="url(#gradArrivee)" />
              <path d="M 10 110 Q 75 40 140 85 T 270 30 T 400 60" fill="none" stroke="#6366f1" strokeWidth="3" strokeLinecap="round" />
              
              {/* Departs Curve */}
              <path d="M 10 130 Q 75 90 140 110 T 270 65 T 400 95 L 400 130 L 0 130 Z" fill="url(#gradDepart)" />
              <path d="M 10 130 Q 75 90 140 110 T 270 65 T 400 95" fill="none" stroke="#0ea5e9" strokeWidth="3" strokeLinecap="round" />

              {/* Data points */}
              <circle cx="270" cy="30" r="4" fill="#4f46e5" />
              <circle cx="270" cy="65" r="4" fill="#0284c7" />

              {/* Labels */}
              <text x="10" y="150" fill="#94a3b8" fontSize="10" fontFamily="monospace">Lun</text>
              <text x="75" y="150" fill="#94a3b8" fontSize="10" fontFamily="monospace">Mar</text>
              <text x="140" y="150" fill="#94a3b8" fontSize="10" fontFamily="monospace">Mer</text>
              <text x="205" y="150" fill="#94a3b8" fontSize="10" fontFamily="monospace">Jeu</text>
              <text x="270" y="150" fill="#4f46e5" fontSize="10" fontWeight="bold" fontFamily="monospace">Ven (Pointe)</text>
              <text x="340" y="150" fill="#94a3b8" fontSize="10" fontFamily="monospace">Sam</text>
            </svg>

            {/* Legend indicators */}
            <div className="flex items-center gap-6 text-xs justify-center pt-2">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-indigo-500" />
                <span className="text-slate-600">Courriers Arrivée ({arrivals.length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-sky-500" />
                <span className="text-slate-600">Courriers Départ ({departures.length})</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Quick Action Cards Block */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs">
        <h3 className="text-xs font-semibold text-slate-800 uppercase tracking-wider mb-4">
          Actions Rapides & Opérations
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          
          <button
            type="button"
            onClick={() => onNavigateToRegister('arrivee')}
            className="flex flex-col items-start rounded-xl border border-slate-100 p-4 transition-all hover:border-indigo-100 hover:bg-indigo-50/20 text-left"
          >
            <span className="rounded-lg bg-indigo-50 p-2 text-indigo-600 text-xs font-bold mb-3">
              + Arrivée
            </span>
            <span className="text-xs font-medium text-slate-900">Enregistrer une Arrivée</span>
            <span className="text-[10px] text-slate-400 mt-1">Saisie d'un courrier arrivant, scan ou dépôt PDF.</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToRegister('depart')}
            className="flex flex-col items-start rounded-xl border border-slate-100 p-4 transition-all hover:border-sky-100 hover:bg-sky-50/20 text-left"
          >
            <span className="rounded-lg bg-sky-50 p-2 text-sky-600 text-xs font-bold mb-3">
              + Départ
            </span>
            <span className="text-xs font-medium text-slate-900">Enregistrer un Départ</span>
            <span className="text-[10px] text-slate-400 mt-1">Attribution d'un code-barres postal et d'une adresse de destination.</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToList()}
            className="flex flex-col items-start rounded-xl border border-slate-100 p-4 transition-all hover:border-slate-200 hover:bg-slate-50 text-left sm:col-span-2 md:col-span-1"
          >
            <span className="rounded-lg bg-slate-100 p-2 text-slate-700 text-xs font-bold mb-3">
              Filtres listes
            </span>
            <span className="text-xs font-medium text-slate-900">Registre Global</span>
            <span className="text-[10px] text-slate-400 mt-1">Recherche par code-barres, impressions de bordereaux et exports.</span>
          </button>

        </div>
      </div>

    </div>
  );
}
