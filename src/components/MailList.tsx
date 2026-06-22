import React, { useState } from 'react';
import { MailItem, DocumentStatus, MailPriority, User } from '../types';
import { Search, SlidersHorizontal, Download, Printer, Shield, Eye, Trash2, ArrowUpDown } from 'lucide-react';
import { generateCode39Pattern } from '../utils/barcodeService';

interface MailListProps {
  mails: MailItem[];
  currentUser: User;
  onSelectMail: (mail: MailItem) => void;
  onDeleteMail?: (id: string) => void;
}

type TabType = 'tous' | 'arrivee' | 'depart' | 'urgents' | 'rgpd_pii';

export default function MailList({ mails, currentUser, onSelectMail, onDeleteMail }: MailListProps) {
  const [activeTab, setActiveTab] = useState<TabType>('tous');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [classificationFilter, setClassificationFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'createdAt' | 'id'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Filter logic
  const filteredMails = mails.filter((mail) => {
    // 1. Search term (matches across title, sender, recipient, barcode)
    const matchesSearch = 
      mail.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mail.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mail.recipient.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mail.id.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    // 2. Directional Tab categorization
    if (activeTab === 'arrivee' && mail.direction !== 'arrivee') return false;
    if (activeTab === 'depart' && mail.direction !== 'depart') return false;
    if (activeTab === 'urgents' && mail.priority !== 'urgent') return false;
    if (activeTab === 'rgpd_pii' && !mail.containsPii) return false;

    // 3. Dropdown status filters
    if (statusFilter !== 'all' && mail.status !== statusFilter) return false;
    if (priorityFilter !== 'all' && mail.priority !== priorityFilter) return false;
    if (classificationFilter !== 'all' && mail.securityClassification !== classificationFilter) return false;

    return true;
  }).sort((a, b) => {
    let valA = a[sortBy];
    let valB = b[sortBy];
    
    if (sortBy === 'createdAt') {
      valA = new Date(a.createdAt).getTime();
      valB = new Date(b.createdAt).getTime();
    }

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const toggleSort = (field: 'createdAt' | 'id') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const getStatusBadge = (status: DocumentStatus) => {
    switch (status) {
      case 'enregistre':
        return <span className="inline-flex items-center rounded-md bg-slate-50 border border-slate-200 px-2 py-0.5 font-mono text-[9.5px] font-bold text-slate-600 uppercase">Enregistré</span>;
      case 'en_cours':
        return <span className="inline-flex items-center rounded-md bg-indigo-50 border border-indigo-200 px-2 py-0.5 font-mono text-[9.5px] font-bold text-indigo-700 uppercase">En Cours</span>;
      case 'distribue':
        return <span className="inline-flex items-center rounded-md bg-sky-50 border border-sky-200 px-2 py-0.5 font-mono text-[9.5px] font-bold text-sky-700 uppercase">Distribué</span>;
      case 'traite':
        return <span className="inline-flex items-center rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-mono text-[9.5px] font-bold text-emerald-700 uppercase">Traité</span>;
      case 'archive':
        return <span className="inline-flex items-center rounded-md bg-purple-50 border border-purple-200 px-2 py-0.5 font-mono text-[9.5px] font-bold text-purple-700 uppercase">Archivé Scellé</span>;
      default:
        return null;
    }
  };

  const getPriorityBadge = (priority: MailPriority) => {
    switch (priority) {
      case 'urgent':
        return <span className="inline-flex items-center rounded-xs bg-red-100 text-red-800 px-1.5 py-0.2 font-sans text-[10px] font-medium font-bold">🔴 Urgent</span>;
      case 'prioritaire':
        return <span className="inline-flex items-center rounded-xs bg-amber-100 text-amber-800 px-1.5 py-0.2 font-sans text-[10px] font-medium font-bold">🟡 Rapide</span>;
      default:
        return <span className="inline-flex items-center rounded-xs bg-slate-100 text-slate-700 px-1.5 py-0.2 font-sans text-[10px] font-medium">🟢 Standard</span>;
    }
  };

  // EXPORT CSV UTILITY
  const exportToCSV = () => {
    // CSV Headers (Semicolon separator for French Excel layout)
    const headers = [
      'ID/Code-Barres',
      'Direction',
      'Type',
      'Objet/Titre',
      'Expediteur',
      'Destinataire',
      'Date Enregistrement',
      'Statut',
      'Urgence',
      'Donnees Personnelles (PII)',
      'Classification Securite',
      'Responsable Suivi'
    ];

    const rows = filteredMails.map(mail => [
      mail.id,
      mail.direction === 'arrivee' ? 'Arrivée' : 'Départ',
      mail.type,
      `"${mail.title.replace(/"/g, '""')}"`,
      `"${mail.sender.replace(/"/g, '""')}"`,
      `"${mail.recipient.replace(/"/g, '""')}"`,
      new Date(mail.createdAt).toLocaleDateString('fr-FR'),
      mail.status,
      mail.priority,
      mail.containsPii ? 'Oui (GDPR)' : 'Non',
      mail.securityClassification,
      mail.assignedTo
    ]);

    const csvContent = "\uFEFF" // Add UTF-8 BOM representation for French characters
      + [headers.join(';'), ...rows.map(e => e.join(';'))].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `rapport_courriers_audit_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // EXPORT PDF / PRINT LIST
  const printReport = () => {
    // Generate a temporary printable iframe or separate style block and print
    window.print();
  };

  return (
    <div id="maillist-component" className="space-y-4">
      
      {/* Category Tabs */}
      <div className="flex overflow-x-auto border-b border-gray-100 pb-px scrollbar-none gap-2">
        {(['tous', 'arrivee', 'depart', 'urgents', 'rgpd_pii'] as TabType[]).map((tab) => {
          const count = mails.filter(m => {
            if (tab === 'tous') return true;
            if (tab === 'arrivee') return m.direction === 'arrivee';
            if (tab === 'depart') return m.direction === 'depart';
            if (tab === 'urgents') return m.priority === 'urgent';
            if (tab === 'rgpd_pii') return m.containsPii;
            return true;
          }).length;

          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap pb-3 text-xs font-semibold px-2 transition-colors relative cursor-pointer ${activeTab === tab ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-900'}`}
            >
              <span>
                {tab === 'tous' && '🗂️ Global'}
                {tab === 'arrivee' && '📥 Arrivées'}
                {tab === 'depart' && '📤 Départs'}
                {tab === 'urgents' && '🔥 Urgents'}
                {tab === 'rgpd_pii' && '🛡️ Archives RGPD'}
              </span>
              <span className="ml-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                {count}
              </span>
              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />
              )}
            </button>
          );
        })}
      </div>

      {/* Searching, Filtering & CSV/PDF Actions bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-white p-3.5 sm:flex-row sm:items-center">
        
        {/* Live Search text input */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher par objet, expéditeur, destinataire ou ID de suivi..."
            className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {/* Dropdown Filters & Exports */}
        <div className="flex flex-wrap items-center gap-2">
          
          <div className="flex items-center gap-1">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
            
            {/* Status select */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200.bg-white p-1 text-[11px] text-slate-700 bg-white"
            >
              <option value="all">Tous les Statuts</option>
              <option value="enregistre">Enregistrés</option>
              <option value="en_cours">En Cours</option>
              <option value="distribue">Remis / Distribués</option>
              <option value="traite">Traités / Clos</option>
              <option value="archive">Archivés scellés</option>
            </select>

            {/* Classification select */}
            <select
              value={classificationFilter}
              onChange={(e) => setClassificationFilter(e.target.value)}
              className="rounded-lg border border-slate-200.bg-white p-1 text-[11px] text-slate-700 bg-white"
            >
              <option value="all">Sûreté (Toutes)</option>
              <option value="public">🌍 Public</option>
              <option value="interne">🔒 Interne</option>
              <option value="confidentiel">⚠️ Confidentiel</option>
            </select>
          </div>

          <div className="h-4 w-px bg-slate-200" />

          {/* Export and Print actions */}
          <div className="flex items-center gap-1.5">
            <button
              id="btn-export-csv"
              type="button"
              onClick={exportToCSV}
              className="flex items-center gap-1 cursor-pointer rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition"
              title="Exporter au format CSV pour Excel/Audit"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden md:inline">CSV</span>
            </button>
            
            <button
              id="btn-print-report"
              type="button"
              onClick={printReport}
              className="flex items-center gap-1 cursor-pointer rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition"
              title="Imprimer le compte-rendu ou générer PDF"
            >
              <Printer className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden md:inline">PDF / Rapport</span>
            </button>
          </div>

        </div>
      </div>

      {/* Main Datatable */}
      <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-3xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-55/40 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3 cursor-pointer select-none" onClick={() => toggleSort('id')}>
                  <span className="flex items-center gap-1">
                    Code-Barre / Id
                    <ArrowUpDown className="h-3 w-3" />
                  </span>
                </th>
                <th className="px-4 py-3 whitespace-nowrap">Objet / Expéditeur</th>
                <th className="px-4 py-3">Assignation</th>
                <th className="px-4 py-3 cursor-pointer select-none" onClick={() => toggleSort('createdAt')}>
                  <span className="flex items-center gap-1">
                    Date
                    <ArrowUpDown className="h-3 w-3" />
                  </span>
                </th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Priorité</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredMails.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Aucun pli enregistré ne correspond aux filtres sélectionnés.
                  </td>
                </tr>
              ) : (
                filteredMails.map((mail) => {
                  const hasConfidentialRestriction = 
                    mail.securityClassification === 'confidentiel' && 
                    currentUser.role === 'secretaire'; // Simulating access policy

                  return (
                    <tr
                      id={`row-${mail.id}`}
                      key={mail.id}
                      className="transition-colors hover:bg-slate-50"
                    >
                      {/* Barcode ID column */}
                      <td className="px-4 py-3 pb-2 flex flex-col justify-start gap-1">
                        <span className="font-mono font-bold text-slate-900">{mail.id}</span>
                        {/* Tiny live simulated barcode aesthetic */}
                        <div className="flex h-3 items-center overflow-hidden w-20 bg-slate-50" opacity="0.4">
                          {generateCode39Pattern(mail.id).bars.slice(0, 14).map((b, i) => (
                            <span key={i} className={`h-full inline-block ${b.isBlack ? 'bg-slate-900' : 'bg-transparent'}`} style={{ width: `${b.width}px` }} />
                          ))}
                        </div>
                      </td>

                      {/* Title & Sender overview */}
                      <td className="px-4 py-3">
                        <div>
                          <div className="flex items-center gap-1.5">
                            {mail.securityClassification === 'confidentiel' && (
                              <span className="rounded-xs bg-red-100 text-red-900 px-1 py-0.2 font-mono text-[9px] font-bold">Confidentialité</span>
                            )}
                            <span className="font-semibold text-slate-900 leading-tight">
                              {mail.title}
                            </span>
                          </div>
                          
                          <p className="mt-0.5 text-[11px] text-slate-400 leading-none">
                            {mail.direction === 'arrivee' ? `De : ${mail.sender}` : `Dest : ${mail.recipient}`}
                          </p>
                        </div>
                      </td>

                      {/* Associated department */}
                      <td className="px-4 py-3 text-slate-600">
                        <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-800">
                          {mail.assignedTo}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-4 py-3 whitespace-nowrap text-slate-500 text-[11px]">
                        {new Date(mail.createdAt).toLocaleDateString('fr-FR')} {new Date(mail.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">
                        {getStatusBadge(mail.status)}
                      </td>

                      {/* Priority */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        {getPriorityBadge(mail.priority)}
                      </td>

                      {/* Action buttons */}
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          
                          {/* Details Trigger */}
                          <button
                            id={`btn-view-${mail.id}`}
                            type="button"
                            onClick={() => onSelectMail(mail)}
                            className="inline-flex items-center gap-1 rounded bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-slate-200 transition"
                            title="Consulter le dossier archivé"
                          >
                            <Eye className="h-3 w-3" />
                            <span>Dossier</span>
                          </button>

                          {/* Delete Action (RBAC Guarded to Admins) */}
                          {onDeleteMail && currentUser.role === 'admin' && (
                            <button
                              id={`btn-del-${mail.id}`}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm(`Êtes-vous sûr de vouloir supprimer définitivement le courrier ${mail.id} ? Cette action sera tracée dans le registre RGPD.`)) {
                                  onDeleteMail(mail.id);
                                }
                              }}
                              className="rounded p-1 text-red-600 hover:bg-red-50 hover:text-red-800 transition"
                              title="Archivage définitif / Purge"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}

                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Audit footer details */}
        <div className="bg-slate-55/20 border-t border-slate-100 px-4 py-3 text-[10.5px] text-slate-400 flex items-center justify-between font-mono">
          <span>{filteredMails.length} pli(s) affiché(s)</span>
          <span className="flex items-center gap-1 text-slate-500">
            <Shield className="h-3 w-3 text-indigo-600" />
            Audit conformité RGPD actif - Chiffrement AES-GCM simulé
          </span>
        </div>
      </div>

    </div>
  );
}
