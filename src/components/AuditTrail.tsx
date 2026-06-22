import React, { useState } from 'react';
import { AuditLog } from '../types';
import { Shield, Search, SlidersHorizontal} from 'lucide-react';

interface AuditTrailProps {
  logs: AuditLog[];
}

export default function AuditTrail({ logs }: AuditTrailProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  const filteredLogs = logs.filter((log) => {
    const matchesSearch = 
      log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.documentId && log.documentId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (roleFilter !== 'all' && log.userRole !== roleFilter) return false;

    return true;
  });

  const getActionBadgeColor = (action: string) => {
    if (action.includes('SUPPRIMER') || action.includes('EFFACEMENT') || action.includes('RGPD')) {
      return 'bg-red-50 text-red-700 border-red-200';
    }
    if (action.includes('MUTATION') || action.includes('MODIFICATION')) {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }
    if (action.includes('SECURISATION')) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    return 'bg-slate-50 text-slate-700 border-slate-200';
  };

  return (
    <div id="audittrail-component" className="space-y-4">
      
      {/* Description block */}
      <div className="rounded-xl border border-indigo-150 bg-indigo-50/10 p-4">
        <div className="flex items-start gap-2.5">
          <Shield className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-indigo-950">Journal Complémentaire de Sécurité & Traçabilité RGPD</h3>
            <p className="text-xs text-indigo-800/80 mt-1">Conformément aux directives de la CNIL et du RGPD (Article 30), toute consultation d'archives chiffrées, scellés de pièces jointes, modification d'identifiant code-barre ou changement d'accès RBAC est immuablement enregistré ci-dessous.</p>
          </div>
        </div>
      </div>

      {/* Filter and search bars */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-white p-3.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher des logs par agent, document, n° de suivi..."
            className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-lg border border-slate-200 p-1 text-[11px] text-slate-700 bg-white"
          >
            <option value="all">Tous les Rôles</option>
            <option value="admin">Administrateur</option>
            <option value="registraire">Registraire</option>
            <option value="secretaire">Secrétaire</option>
            <option value="auditeur">Auditeur</option>
          </select>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-3xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-55/40 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Horodatage (UTC)</th>
                <th className="px-4 py-3">Agent de l'État</th>
                <th className="px-4 py-3">Événement de Sécurisation</th>
                <th className="px-4 py-3">Dossier</th>
                <th className="px-4 py-3">Détails Tracés</th>
                <th className="px-4 py-3 text-right">Adresse IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Aucun log de sécurité disponible pour vos requêtes.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="transition-colors hover:bg-slate-50 font-mono text-[11px]">
                    
                    {/* Timestamp */}
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleDateString('fr-FR')} {new Date(log.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>

                    {/* Contributor Profile */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-sans font-semibold text-slate-800 flex items-center gap-1">
                        <span className="text-[9.5px] uppercase font-mono px-1 rounded bg-slate-100 text-slate-600 block">
                          {log.userRole}
                        </span>
                        {log.userName}
                      </div>
                    </td>

                    {/* Action */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-flex items-center rounded-sm border px-1.5 py-0.2 font-bold uppercase text-[9.5px] ${getActionBadgeColor(log.action)}`}>
                        {log.action}
                      </span>
                    </td>

                    {/* Document ID */}
                    <td className="px-4 py-3 whitespace-nowrap font-bold text-slate-900">
                      {log.documentId ? log.documentId : 'N/A'}
                    </td>

                    {/* Event Description summary */}
                    <td className="px-4 py-3 text-slate-600 font-sans leading-tight">
                      {log.details}
                    </td>

                    {/* IP check */}
                    <td className="px-4 py-3 text-right text-slate-400">
                      {log.ipAddress}
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
