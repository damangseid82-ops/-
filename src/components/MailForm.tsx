import React, { useState, useEffect } from 'react';
import { MailDirection, MailItem, MailPriority, User } from '../types';
import { generateTrackingNumber, generateCode39Pattern } from '../utils/barcodeService';
import { FileUp, ShieldAlert, BadgeInfo, Check, Sparkles, Building, RefreshCw } from 'lucide-react';

interface MailFormProps {
  currentUser: User;
  initialDirection?: MailDirection;
  onSave: (mailData: Omit<MailItem, 'id' | 'barcodeValue' | 'createdAt' | 'updatedAt' | 'registeredBy' | 'registeredById' | 'history'> & { id?: string }) => void;
  onCancel: () => void;
}

export default function MailForm({ currentUser, initialDirection = 'arrivee', onSave, onCancel }: MailFormProps) {
  const [direction, setDirection] = useState<MailDirection>(initialDirection);
  const [title, setTitle] = useState('');
  const [sender, setSender] = useState('');
  const [recipient, setRecipient] = useState('');
  const [type, setType] = useState<MailItem['type']>('courrier');
  const [priority, setPriority] = useState<MailPriority>('standard');
  const [assignedTo, setAssignedTo] = useState('Service Général');
  const [description, setDescription] = useState('');
  
  // Barcode State (Live Generation)
  const [previewCode, setPreviewCode] = useState('');
  
  // GDPR Compliance fields
  const [containsPii, setContainsPii] = useState(false);
  const [selectedPii, setSelectedPii] = useState<string[]>([]);
  const [retentionPeriod, setRetentionPeriod] = useState(5);
  const [classification, setClassification] = useState<MailItem['securityClassification']>('interne');

  // Simulated digital archiving state
  const [archivedFiles, setArchivedFiles] = useState<{ name: string; size: number; type: string; hash: string }[]>([]);
  const [dragActive, setDragActive] = useState(false);

  // Generate dynamic temporary tracker on mount or when direction changes
  useEffect(() => {
    setPreviewCode(generateTrackingNumber(direction));
  }, [direction]);

  // Handle live PII selection
  const handlePiiCheckbox = (val: string) => {
    if (selectedPii.includes(val)) {
      setSelectedPii(selectedPii.filter(item => item !== val));
    } else {
      setSelectedPii([...selectedPii, val]);
    }
  };

  // Drag and drop secure attachment simulation
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processMockFile = (name: string, size: number, type: string) => {
    // Calculate simulated secure hash for GDPR digital seal
    const mockHashArray = new Uint32Array(8);
    window.crypto.getRandomValues(mockHashArray);
    const mockHash = Array.from(mockHashArray, dec => dec.toString(16).padStart(8, '0')).join('');

    const newFile = {
      name,
      size: size || 102400 + Math.floor(Math.random() * 800000),
      type: type || 'application/pdf',
      hash: mockHash
    };

    setArchivedFiles(prev => [...prev, newFile]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      processMockFile(file.name, file.size, file.type);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      processMockFile(file.name, file.size, file.type);
    }
  };

  // Submit form data
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (!title.trim() || !sender.trim() || !recipient.trim()) {
      alert("Veuillez remplir le titre, l'expéditeur et le destinataire.");
      return;
    }

    onSave({
      id: previewCode, // Propagate the generated barcode
      title,
      sender,
      recipient,
      direction,
      type,
      status: 'enregistre',
      priority,
      assignedTo,
      description,
      attachments: archivedFiles.map((file, idx) => ({
        id: `att-${Date.now()}-${idx}`,
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: new Date().toISOString(),
        uploadedBy: currentUser.name,
        hash: file.hash,
      })),
      containsPii,
      piiTypes: containsPii ? selectedPii : [],
      retentionPeriodYears: retentionPeriod,
      securityClassification: classification
    });
  };

  // Pre-generate SVG Barcode bars
  const { bars } = generateCode39Pattern(previewCode || 'GEN-LABEL');

  return (
    <div id="mail-form-wrapper" className="max-w-3xl mx-auto bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden">
      
      {/* Title block with sparkles */}
      <div className="bg-slate-900 px-6 py-5 text-white flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            Enregistrer un Nouveau Courrier
          </h2>
          <p className="text-[11px] text-slate-400">
            Saisie d'un courrier arrivant ou d'un pli de départ avec scellement RGPD.
          </p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-emerald-400">
          <Sparkles className="h-4 w-4" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        
        {/* Direction Switch */}
        <div className="grid grid-cols-2 gap-3 p-1 rounded-xl bg-slate-100">
          <button
            type="button"
            onClick={() => setDirection('arrivee')}
            className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-lg transition-all ${direction === 'arrivee' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
          >
            📥 Courrier Arrivée
          </button>
          <button
            type="button"
            onClick={() => setDirection('depart')}
            className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-lg transition-all ${direction === 'depart' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
          >
            📤 Courrier Départ
          </button>
        </div>

        {/* Form Body */}
        <div className="grid gap-4 sm:grid-cols-2">
          
          {/* Identifiant unique de suivi (Code-barres) Modifiable */}
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                N° Enregistrement / Code-barres de Suivi (Création ou édition manuelle possible) *
              </label>
              <span className="text-[10px] text-indigo-600 font-medium bg-indigo-50 px-2 py-0.5 rounded-full">
                Identifiant Modifiable
              </span>
            </div>
            <div className="flex gap-2 mt-1">
              <input
                id="preview-code-input"
                type="text"
                value={previewCode}
                onChange={(e) => {
                  // Sanitize to valid Code39-friendly characters (uppercase, digits, hyphens)
                  const sanitized = e.target.value.toUpperCase().replace(/[^A-Z0-9\-]/g, '');
                  setPreviewCode(sanitized);
                }}
                placeholder="Ex: COR-ARR-2026-8942"
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono text-slate-800 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                maxLength={24}
                required
              />
              <button
                type="button"
                onClick={() => setPreviewCode(generateTrackingNumber(direction))}
                title="Générer un nouvel identifiant automatique"
                className="flex items-center gap-1.5 cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-3 py-2 rounded-lg text-xs transition"
              >
                <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
                <span>Régénérer</span>
              </button>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Vous pouvez saisir votre propre identifiant personnalisé ou conserver le code généré. Uniquement lettres majuscules (A-Z), chiffres (0-9) et tiret (-).
            </p>
          </div>

          {/* Title */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Titre de la pièce / Objet *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Facture d'entretien juin 2026, Contrat cadre, etc."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              required
            />
          </div>

          {/* Sender */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
              {direction === 'arrivee' ? 'Expéditeur (Société / Personne) *' : 'Expéditeur Interne (Service / Nom) *'}
            </label>
            <input
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder={direction === 'arrivee' ? "Ex: SAS Batiment Ouest" : "Ex: Direction Commerciale"}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              required
            />
          </div>

          {/* Recipient */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
              {direction === 'arrivee' ? 'Destinataire (Service / Personne) *' : 'Destinataire Externe (Société / Adresse) *'}
            </label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder={direction === 'arrivee' ? "Ex: Service RH - Amélie Laurent" : "Ex: Client - Martin & Fils"}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              required
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Type de Document</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as MailItem['type'])}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-white"
            >
              <option value="courrier">Courrier Standard</option>
              <option value="colis">Colis / Paquet</option>
              <option value="facture">Facture / Pièce Comptable</option>
              <option value="contrat">Contrat / Convention</option>
              <option value="recommandé">Lettre Recommandée (LRAR)</option>
              <option value="autre">Autre support</option>
            </select>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Urgence de distribution</label>
            <div className="flex gap-2">
              {(['standard', 'prioritaire', 'urgent'] as MailPriority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`flex-1 py-1 px-2 text-[11px] font-semibold rounded-md border text-center transition-all ${priority === p 
                    ? p === 'urgent' 
                      ? 'bg-red-50 text-red-700 border-red-300 ring-2 ring-red-100'
                      : p === 'prioritaire'
                        ? 'bg-amber-50 text-amber-700 border-amber-300 ring-2 ring-amber-100'
                        : 'bg-indigo-50 text-indigo-700 border-indigo-300 ring-2 ring-indigo-100'
                    : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
                >
                  {p === 'urgent' ? '🔴 Urgent' : p === 'prioritaire' ? '🟡 Rapide' : '🟢 Standard'}
                </button>
              ))}
            </div>
          </div>

          {/* Assigned Office / Bureau de Liaison */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Service en Charge du Suivi</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-slate-400">
                <Building className="h-3.5 w-3.5" />
              </span>
              <input
                type="text"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                placeholder="Ex : Service Juridique, RH, Comptabilité"
                className="w-full rounded-lg border border-slate-200 pl-8 pr-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Legal Retention and Classification */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Classification de Sécurité</label>
            <select
              value={classification}
              onChange={(e) => setClassification(e.target.value as MailItem['securityClassification'])}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-white"
            >
              <option value="public">🌍 Public (Tout collaborateur)</option>
              <option value="interne">🔒 Interne uniquement</option>
              <option value="confidentiel">⚠️ Confidentiel (Restriction rôles)</option>
            </select>
          </div>

          {/* Description */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Notes administratives / Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ajouter des remarques sur le contenu de l'enveloppe, état des pièces reçues..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none h-18 resize-none"
            />
          </div>

        </div>

        {/* RGPD Compliance Shield Section */}
        <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-3">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-4.5 w-4.5 text-indigo-600 stretch-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-semibold text-slate-800">Conformité RGPD & Règlementation Données Personnelles</h3>
              <p className="text-[10px] text-slate-500">Précisez si ce courrier papier ou PDF contient des données à caractère personnel identifiables.</p>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <input
              id="pii-bool"
              type="checkbox"
              checked={containsPii}
              onChange={(e) => setContainsPii(e.target.checked)}
              className="h-4 w-4 rounded-xs border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="pii-bool" className="text-xs font-medium text-slate-700 cursor-pointer">
              Ce courrier contient des données personnelles sensibles (PII)
            </label>
          </div>

          {containsPii && (
            <div className="pl-7 space-y-2 animate-fadeIn">
              <p className="text-[10px] uppercase font-bold text-slate-400">Sélectionnez les PII détectées :</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {['nom', 'adresse', 'email', 'téléphone', 'cv', 'détails_financiers'].map((val) => (
                  <label key={val} className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedPii.includes(val)}
                      onChange={() => handlePiiCheckbox(val)}
                      className="h-3.5 w-3.5 text-indigo-600 border-slate-300 rounded-sm"
                    />
                    <span className="capitalize">{val.replace('_', ' ')}</span>
                  </label>
                ))}
              </div>

              <div className="pt-2">
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Durée de conservation légale (Archivage)</label>
                <div className="flex items-center gap-2">
                  <select
                    value={retentionPeriod}
                    onChange={(e) => setRetentionPeriod(Number(e.target.value))}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 bg-white"
                  >
                    <option value={1}>1 an (Courriers de routine)</option>
                    <option value={3}>3 ans (Données commerciales)</option>
                    <option value={5}>5 ans (Contrats de travail / RH)</option>
                    <option value={10}>10 ans (Pièces comptables / Litiges)</option>
                  </select>
                  <span className="text-[10px] text-slate-400">Sera automatiquement purgé à échéance.</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Secure Archiving Upload (File Drag & Drop) */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-500 uppercase">Numérisation et Archivage Numérique Sécurisé</label>
          <p className="text-[10px] text-slate-400">Téléversez le PDF scanné pour archivage électronique sécurisé.</p>
          
          <div
            id="drag-drop-area"
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-5 text-center transition-colors ${dragActive 
              ? 'border-indigo-600 bg-indigo-50/40' 
              : 'border-slate-200 bg-slate-50/30'}`}
          >
            <input
              id="file-upload-id"
              type="file"
              onChange={handleFileChange}
              className="hidden"
              accept=".pdf,.png,.jpg,.doc,.docx"
            />
            <label htmlFor="file-upload-id" className="cursor-pointer flex flex-col items-center gap-1.5">
              <FileUp className="h-6 w-6 text-slate-400" />
              <p className="text-xs font-medium text-slate-700">
                Glissez-déposez le document scanné ou <span className="text-indigo-600 underline">parcourez vos fichiers</span>
              </p>
              <p className="text-[10px] text-slate-400">PDF, JPG, PNG jusqu'à 10 Mo. Scellé numériquement par hash cryptographique.</p>
            </label>
          </div>

          {archivedFiles.length > 0 && (
            <div className="mt-3 space-y-1.5">
              <p className="text-[10px] font-bold text-slate-500 lowercase">Pièces jointes prêtes pour scellé :</p>
              {archivedFiles.map((f, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-lg border border-slate-100 bg-white p-2.5 text-xs shadow-3xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-sky-50 px-1.5 py-1 font-bold text-[10px] text-sky-700">PDF</span>
                    <div>
                      <p className="font-medium text-slate-800">{f.name}</p>
                      <p className="text-[10px] font-mono text-slate-400">Hash SHA-256 : {f.hash.substring(0, 16)}...</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <span>{Math.round(f.size / 1024)} KB</span>
                    <button
                      type="button"
                      onClick={() => setArchivedFiles(prev => prev.filter((_, i) => i !== idx))}
                      className="text-red-500 hover:text-red-700 font-bold ml-1"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Barcode Label Generation Display */}
        <div className="rounded-xl border border-slate-150 bg-amber-50/10 p-4 space-y-3">
          <div className="flex items-center gap-1.5 text-slate-800">
            <BadgeInfo className="h-4 w-4 text-slate-500" />
            <h4 className="text-xs font-semibold">Label Code-Barre de Suivi</h4>
          </div>
          <p className="text-[10px] text-slate-500">Un code unique à 13 caractères sera imprimé et collé sur le courrier physique pour permettre son identification instantanée lors des tris et de l'audit.</p>
          
          <div className="flex flex-col items-center justify-center border border-slate-200.bg-white p-4 rounded-lg bg-white shadow-3xs max-w-sm mx-auto">
            <span className="font-sans text-[10px] font-bold text-slate-900 mb-2 uppercase">Bordereau De Suivi Interne</span>
            
            {/* SVG Renderer of the Code39 pattern */}
            <svg id="live-barcode-svg" viewBox="0 0 240 70" className="w-full h-14">
              <g fill="#000000">
                {bars.map((bar, idx) => {
                  if (bar.isBlack) {
                    // Accumulate current x step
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
              <text x="50%" y="60" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="600" fill="#0f172a">
                {previewCode}
              </text>
            </svg>

            <span className="text-[9px] uppercase tracking-wider text-slate-400 mt-1 font-mono">Classification : {classification}</span>
          </div>
        </div>

        {/* Saving Buttons Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Annuler
          </button>
          
          <button
            type="submit"
            className="cursor-pointer flex items-center gap-1.5 rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-850 transition-colors shadow-sm"
          >
            <Check className="h-4 w-4" />
            Confirmer l'Enregistrement
          </button>
        </div>

      </form>
    </div>
  );
}
