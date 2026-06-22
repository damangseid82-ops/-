import React, { useState, useEffect } from 'react';
import { MailItem, DocumentStatus, User, Attachment } from '../types';
import { generateCode39Pattern } from '../utils/barcodeService';
import { Printer, Calendar, User as UserIcon, ShieldAlert, FolderKey, FileText, CheckCircle2, Trash, X, Edit2, Check } from 'lucide-react';

interface MailDetailProps {
  mail: MailItem;
  currentUser: User;
  onClose: () => void;
  onUpdateStatus: (id: string, newStatus: DocumentStatus, comment: string) => void;
  onTriggerRightToErasure?: (id: string) => void; // Simulated GDPR right to erasure
  onUpdateMailId?: (oldId: string, newId: string) => void; // Support modifying existing registered tracking numbers
}

export default function MailDetail({
  mail,
  currentUser,
  onClose,
  onUpdateStatus,
  onTriggerRightToErasure,
  onUpdateMailId
}: MailDetailProps) {
  const [showPrintLabel, setShowPrintLabel] = useState(false);
  const [newStatus, setNewStatus] = useState<DocumentStatus>(mail.status);
  const [statusComment, setStatusComment] = useState('');
  const [activePdfPreview, setActivePdfPreview] = useState<Attachment | null>(null);

  // ID editing state
  const [isEditingId, setIsEditingId] = useState(false);
  const [editedId, setEditedId] = useState(mail.id);

  // Sync edited ID if original changes
  useEffect(() => {
    setEditedId(mail.id);
    setNewStatus(mail.status);
  }, [mail.id, mail.status]);

  const getStatusLabelFr = (status: DocumentStatus) => {
    switch (status) {
      case 'enregistre': return 'Enregistré (Physique ou PDF)';
      case 'en_cours': return 'En cours de traitement';
      case 'distribue': return 'Remis au destinataire';
      case 'traite': return 'Traité avec accusé réception';
      case 'archive': return 'Sécurisé / Scellé';
      default: return status;
    }
  };

  const getPriorityLabelFr = (priority: MailItem['priority']) => {
    switch (priority) {
      case 'urgent': return '🔴 Urgent (Attention immédiate)';
      case 'prioritaire': return '🟡 Rapide';
      default: return '🟢 Standard';
    }
  };

  const handleIdSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role !== 'admin' && currentUser.role !== 'registraire') {
      alert("Privilèges insuffisants : Seul un Administrateur (DPO) ou Registraire peut modifier l'identifiant d'un pli.");
      return;
    }
    const cleanId = editedId.toUpperCase().replace(/[^A-Z0-9\-]/g, '');
    if (!cleanId) {
      alert("L'identifiant ne peut pas être vide.");
      return;
    }
    if (cleanId === mail.id) {
      setIsEditingId(false);
      return;
    }
    if (onUpdateMailId) {
      onUpdateMailId(mail.id, cleanId);
    }
    setIsEditingId(false);
  };

  const canEditStatus = currentUser.role !== 'auditeur'; // Auditors are read-only

  // Barcode pattern calculation
  const { bars } = generateCode39Pattern(mail.id);

  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditStatus) return;
    onUpdateStatus(mail.id, newStatus, statusComment.trim() || `Passage au statut : ${newStatus}`);
    setStatusComment('');
  };

  const calculateExpiryDate = (createdAt: string, years: number) => {
    const date = new Date(createdAt);
    date.setFullYear(date.getFullYear() + years);
    return date.toLocaleDateString('fr-FR');
  };

  // Printable slip view logic
  const handlePrintSlip = () => {
    const originalContent = document.body.innerHTML;
    const slipElement = document.getElementById('printable-bordereau-slip');
    if (slipElement) {
      // Set to printable slip and request browser print
      window.print();
    }
  };

  return (
    <div id="maildetail-component" className="bg-white border border-slate-100 rounded-2xl shadow-md overflow-hidden h-full flex flex-col">
      
      {/* Top Header details */}
      <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
        <div>
          <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400">Dossier Numérique Traçable</span>
          {isEditingId ? (
            <form onSubmit={handleIdSubmit} className="flex items-center gap-1.5 mt-0.5">
              <input
                type="text"
                value={editedId}
                onChange={(e) => setEditedId(e.target.value.toUpperCase().replace(/[^A-Z0-9\-]/g, ''))}
                className="bg-white/15 border border-white/20 rounded px-2 py-0.5 text-xs text-white font-mono focus:outline-none focus:ring-1 focus:ring-indigo-400 max-w-[170px]"
                maxLength={24}
                required
                autoFocus
              />
              <button
                type="submit"
                className="p-1 rounded bg-indigo-600 hover:bg-indigo-505 text-white transition cursor-pointer"
                title="Enregistrer l'identifiant"
              >
                <Check className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => { setIsEditingId(false); setEditedId(mail.id); }}
                className="p-1 rounded bg-white/10 hover:bg-white/20 text-slate-300 transition cursor-pointer"
                title="Annuler"
              >
                <X className="h-3 w-3" />
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-2 mt-0.5">
              <h3 className="text-sm font-semibold tracking-tight font-mono">{mail.id}</h3>
              {(currentUser.role === 'admin' || currentUser.role === 'registraire') && (
                <button
                  type="button"
                  onClick={() => setIsEditingId(true)}
                  className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                  title="Modifier l'identifiant unique"
                >
                  <Edit2 className="h-3 w-3 text-indigo-400" />
                </button>
              )}
            </div>
          )}
        </div>
        <button
          id="btn-close-detail"
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        
        {/* Core details */}
        <div className="space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-800 leading-tight">{mail.title}</h2>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-mono">Classification : {mail.securityClassification}</p>
            </div>
            
            <button
              id="btn-generate-print"
              type="button"
              onClick={() => setShowPrintLabel(!showPrintLabel)}
              className="flex items-center gap-1 cursor-pointer rounded-lg border border-slate-200 hover:bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition"
            >
              <Printer className="h-3 w-3 text-slate-500" />
              <span>Générer Étiquette</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-50 bg-slate-55/30 p-3.5 text-[11.5px] text-slate-700">
            <div>
              <span className="block text-[9.5px] font-bold text-slate-400 uppercase">Flux</span>
              <span className="font-medium text-slate-800">{mail.direction === 'arrivee' ? '📥 Entrant (Arrivée)' : '📤 Sortant (Départ)'}</span>
            </div>
            <div>
              <span className="block text-[9.5px] font-bold text-slate-400 uppercase">Priorité</span>
              <span className="font-medium text-slate-800">{getPriorityLabelFr(mail.priority)}</span>
            </div>
            <div>
              <span className="block text-[9.5px] font-bold text-slate-400 uppercase">Expéditeur / Origine</span>
              <span className="font-medium text-slate-800 leading-tight block">{mail.sender}</span>
            </div>
            <div>
              <span className="block text-[9.5px] font-bold text-slate-400 uppercase">Destinataire / Assignation</span>
              <span className="font-medium text-slate-800 leading-tight block">{mail.recipient}</span>
            </div>
            <div>
              <span className="block text-[9.5px] font-bold text-slate-400 uppercase">Type support</span>
              <span className="font-medium text-slate-800 capitalize">{mail.type}</span>
            </div>
            <div>
              <span className="block text-[9.5px] font-bold text-slate-400 uppercase">Responsable de Suivi</span>
              <span className="font-medium text-slate-800">{mail.assignedTo}</span>
            </div>
          </div>
        </div>

        {/* Printable Barcode slip drawer block */}
        {showPrintLabel && (
          <div id="slip-block" className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 space-y-3 p-4 animate-fadeIn">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-800">Aperçu du Bordereau de Suivi</span>
              <button
                type="button"
                onClick={handlePrintSlip}
                className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-[10.5px] px-2.5 py-1 rounded-md"
              >
                Imprimer Bip/Label
              </button>
            </div>
            
            {/* Real printable document wrapper */}
            <div id="printable-bordereau-slip" className="bg-white border border-slate-350 p-4 rounded-lg shadow-sm text-center max-w-sm mx-auto font-sans">
              <div className="border-b-2 border-slate-900 pb-2 mb-2 text-[10px] uppercase font-bold text-slate-900 tracking-wider">
                🏷️ République Française - Pli Enregistré
              </div>
              <h4 className="text-xs font-extrabold text-slate-900 uppercase">Bordereau De Circulation Suivi</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Scannez ce label à chaque étape logistique</p>

              {/* High precision SVG Barcode */}
              <div className="my-4 flex justify-center">
                <svg viewBox="0 0 240 70" className="w-full h-16">
                  <g fill="#000000">
                    {bars.map((bar, idx) => {
                      if (bar.isBlack) {
                        const previousX = bars.slice(0, idx).reduce((acc, curr) => acc + curr.width, 0);
                        return (
                          <rect
                            key={idx}
                            x={previousX * 1.5 + 10}
                            y="2"
                            width={bar.width * 1.5}
                            height="45"
                          />
                        );
                      }
                      return null;
                    })}
                  </g>
                  <text x="50%" y="60" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="600" fill="#000000">
                    {mail.id}
                  </text>
                </svg>
              </div>

              <div className="text-[10px] text-left border-t border-slate-200 pt-2 space-y-1 text-slate-800">
                <p><strong>Objet :</strong> {mail.title}</p>
                <p><strong>Origine / Exp :</strong> {mail.sender}</p>
                <p><strong>Service assigné :</strong> {mail.assignedTo}</p>
                <p><strong>Date d'arrivée :</strong> {new Date(mail.createdAt).toLocaleDateString('fr-FR')}</p>
                <p className="text-[9px] uppercase tracking-wide text-slate-400 font-mono mt-1 text-center">Conformité RGPD garantie</p>
              </div>
            </div>
          </div>
        )}

        {/* Change Mail Real-time Status block */}
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-3xs space-y-3">
          <h4 className="text-xs font-semibold text-slate-800">Mise à Jour de l'Aiguillage</h4>
          
          {canEditStatus ? (
            <form onSubmit={handleStatusSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[9px] uppercase font-semibold text-slate-400 mb-1">Nouveau Statut</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as DocumentStatus)}
                    className="w-full rounded-lg border border-slate-200 p-1.5 text-xs text-slate-800 bg-white"
                  >
                    <option value="enregistre">Enregistré (Aiguillage)</option>
                    <option value="en_cours">En Cours de Traitement</option>
                    <option value="distribue">Remis / Signé</option>
                    <option value="traite">Traité / Clos</option>
                    <option value="archive">Transféré Archives Scellées</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] uppercase font-semibold text-slate-400 mb-1">Par collaborateur</label>
                  <input
                    type="text"
                    value={currentUser.name}
                    readOnly
                    className="w-full rounded-lg border border-slate-200 p-1.5 text-xs text-slate-500 bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] uppercase font-semibold text-slate-400 mb-1">Avis de transmission / Action menée</label>
                <input
                  type="text"
                  value={statusComment}
                  onChange={(e) => setStatusComment(e.target.value)}
                  placeholder="Ex : Remis en mains propres à M. Moreau contre décharge."
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="cursor-pointer bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition-colors"
                >
                  Valider l'Étape
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-amber-50/50 rounded-lg p-3 text-[11px] text-amber-800 border border-amber-100 flex items-start gap-1.5">
              <span>⚠️ Les auditeurs n'ont pas l'autorisation d'éditer ou de changer l'état d'acheminement des colis et courriers.</span>
            </div>
          )}
        </div>

        {/* Secure Electronic Archiving Attachment viewer */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-slate-800">Archivage Numérique des Pièces Justificatives</h4>
          
          {mail.attachments.length === 0 ? (
            <p className="text-xs text-slate-400 italic">Aucune pièce jointe numérisée liée à cet enregistrement.</p>
          ) : (
            <div className="space-y-2">
              {mail.attachments.map((file) => (
                <div key={file.id} className="rounded-xl border border-slate-100 p-3 bg-white shadow-3xs space-y-2">
                  <div className="flex items-start justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-pink-50 flex items-center justify-center text-pink-700">
                        <FileText className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">{file.name}</p>
                        <p className="text-[10px] text-slate-400">Scanné par {file.uploadedBy} le {new Date(file.uploadedAt).toLocaleDateString('fr-FR')}</p>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400">{Math.round(file.size / 1024)} KB</span>
                  </div>

                  <div className="flex items-center gap-2 pt-1 border-t border-slate-50 text-[10.5px]">
                    <span className="text-slate-400 flex items-center gap-1 font-mono text-[9px] truncate max-w-[200px]">
                      🔐 SHA-256 : {file.hash}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActivePdfPreview(activePdfPreview?.id === file.id ? null : file)}
                      className="ml-auto text-indigo-700 font-bold hover:underline"
                    >
                      {activePdfPreview?.id === file.id ? "Masquer" : "Visualiser"}
                    </button>
                  </div>

                  {/* Simulated PDF secure viewer */}
                  {activePdfPreview?.id === file.id && (
                    <div className="mt-2 border border-slate-150 rounded-lg p-4 bg-slate-900 text-slate-100 font-mono text-[9.5px] max-h-48 overflow-y-auto space-y-2.5 shadow-inner">
                      <div className="flex items-center justify-between border-b border-white/10 pb-1 text-white">
                        <span>📄 Visionneuse Intégrée Auditable</span>
                        <span className="text-emerald-400">● Chiffré AES 256</span>
                      </div>
                      <p className="text-white font-sans text-xs">Aperçu du contenu scanné du courrier :</p>
                      <ul className="list-disc pl-4 font-sans text-slate-300 space-y-1">
                        <li><strong>Identité :</strong> {mail.sender} -&gt; {mail.recipient}</li>
                        <li><strong>Objet enregistré :</strong> {mail.title}</li>
                        <li><strong>Description :</strong> {mail.description || 'Non spécifiée'}</li>
                        <li><strong>Norme RGPD :</strong> {mail.containsPii ? 'Données personnelles masquées s\'il y a lieu.' : 'Aucun PII critique.'}</li>
                      </ul>
                      <p className="text-slate-400 pt-2 border-t border-white/5 text-[8.5px] text-center">Fichier scellé et enregistré sur le disque de l'application.</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Dynamic timeline chain-of-custody track system */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-slate-800">Historique et Traçabilité (Suivi de Piste)</h4>
          
          <div className="flow-root pl-2 border-l border-slate-150 space-y-4">
            {mail.history.map((hist, idx) => (
              <div key={idx} className="relative pb-1">
                <span className="absolute -left-[12.5px] top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white ring-2 ring-slate-150">
                  <CheckCircle2 className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                </span>
                <div className="ml-4">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="font-semibold text-slate-800">{hist.action}</span>
                    <span className="font-mono text-[9px] text-slate-400">
                      {new Date(hist.timestamp).toLocaleDateString('fr-FR')} {new Date(hist.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">{hist.details}</p>
                  <p className="text-[9.5px] text-slate-400 mt-1 font-mono">Agent responsable : {hist.user}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* GDPR Compliance and Retention Erasure */}
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/10 p-4 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-4.5 w-4.5 text-indigo-700 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-semibold text-indigo-950">Conformité RGPD Légale</h4>
              <p className="text-[10px] text-indigo-800/80">Règlementation informatique et liberté relative à ce pli.</p>
            </div>
          </div>

          <div className="text-[11px] space-y-1 text-slate-700 font-sans">
            <p><strong>Données Personnelles (PII) :</strong> {mail.containsPii ? `Oui (${mail.piiTypes?.join(', ')})` : 'Non détectées'}</p>
            <p><strong>Période de Conservation Générale :</strong> {mail.retentionPeriodYears} ans</p>
            <p><strong>Date estimée de purge définitive :</strong> {calculateExpiryDate(mail.createdAt, mail.retentionPeriodYears)}</p>
          </div>

          {/* RGPD Right to erasure (Droit à l'oubli) triggers */}
          {mail.containsPii && onTriggerRightToErasure && currentUser.role === 'admin' && (
            <div className="pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  if (confirm("⚠️ Souhaitez-vous invoquer le 'Droit à l'oubli' (Article 17 du RGPD) pour ce dossier ? Toutes les métadonnées de données personnelles ainsi que les pièces jointes chiffrées seront EXCLUSIVEMENT et DEFINITIVEMENT effacées du serveur.")) {
                    onTriggerRightToErasure(mail.id);
                  }
                }}
                className="w-full text-center bg-red-50 hover:bg-red-100 text-red-700 rounded-lg py-1.5 text-[10.5px] font-semibold border border-red-200 transition"
              >
                Invoquer le droit à l'effacement (Droit à l'oubli)
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
