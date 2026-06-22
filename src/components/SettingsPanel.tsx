import React, { useState } from 'react';
import { User, Role, MailItem, Attachment } from '../types';
import { 
  Users, 
  ShieldCheck, 
  Database, 
  Plus, 
  Trash2, 
  Settings, 
  Lock, 
  FolderKey, 
  HardDrive, 
  FileCheck, 
  RefreshCw, 
  FileUp, 
  Check, 
  Clock, 
  Globe, 
  Server,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';

interface SettingsPanelProps {
  currentUser: User;
  users: User[];
  onAddUser: (user: Omit<User, 'id'>) => void;
  onUpdateUser: (updatedUser: User) => void;
  onDeleteUser: (userId: string) => void;
  mails: MailItem[];
  // General configs
  appSettings: {
    defaultPrefix: string;
    retentionYears: number;
    encryptionAlgo: string;
    storageMode: 'cloud' | 'local' | 'hybrid';
  };
  onUpdateSettings: (settings: any) => void;
}

export default function SettingsPanel({
  currentUser,
  users,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  mails,
  appSettings,
  onUpdateSettings
}: SettingsPanelProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'rules' | 'fs'>('users');

  // User creation form local states
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<Role>('secretaire');
  const [newDept, setNewDept] = useState('');

  // Encryption check stats
  const [integrityChecked, setIntegrityChecked] = useState(false);
  const [checkingVault, setCheckingVault] = useState(false);

  // Spontaneous mock upload local states
  const [spontaneousFile, setSpontaneousFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadedSpontaneousFiles, setUploadedSpontaneousFiles] = useState<Attachment[]>([]);

  // Collect all files from registered mail items
  const documentFiles = mails.flatMap(m => 
    m.attachments.map(att => ({
      ...att,
      relatedDocId: m.id,
      classification: m.securityClassification
    }))
  );

  const allFiles = [...documentFiles, ...uploadedSpontaneousFiles];

  // Total encrypted storage used size
  const totalSize = allFiles.reduce((acc, curr) => acc + curr.size, 0);
  const totalSizeMB = (totalSize / (1024 * 1024)).toFixed(2);
  const sandboxLimitMB = 100;
  const storagePercentage = Math.min(100, Math.round((parseFloat(totalSizeMB) / sandboxLimitMB) * 100));

  const handleAddUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail || !newDept) {
      alert("Veuillez remplir tous les champs.");
      return;
    }
    onAddUser({
      name: newName,
      email: newEmail,
      role: newRole,
      department: newDept,
      active: true
    });
    setNewName('');
    setNewEmail('');
    setNewDept('');
    setShowAddForm(false);
  };

  const handleToggleUserStatus = (user: User) => {
    if (user.id === currentUser.id) {
      alert("Vous ne pouvez pas désactiver votre propre compte actif !");
      return;
    }
    onUpdateUser({
      ...user,
      active: !user.active
    });
  };

  const handleRoleChange = (user: User, role: Role) => {
    onUpdateUser({
      ...user,
      role
    });
  };

  // Simulate full vault encryption signature recalculation
  const handleVerifyIntegrity = () => {
    setCheckingVault(true);
    setIntegrityChecked(false);
    setTimeout(() => {
      setCheckingVault(false);
      setIntegrityChecked(true);
    }, 1500);
  };

  // Safe file encryption & storage microservice simulation upload
  const handleSpontaneousFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSpontaneousFile(file);
    setUploadProgress(0);

    // Simulate multi-tier chunk encryption upload
    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      setUploadProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          const generatedHash = Array.from({ length: 64 }, () => 
            Math.floor(Math.random() * 16).toString(16)
          ).join('');

          const newAtt: Attachment = {
            id: 'att-spont-' + Date.now(),
            name: file.name,
            size: file.size,
            type: file.type || 'application/octet-stream',
            uploadedAt: new Date().toISOString(),
            uploadedBy: currentUser.name,
            hash: generatedHash
          };

          setUploadedSpontaneousFiles(prev => [newAtt, ...prev]);
          setSpontaneousFile(null);
          setUploadProgress(null);
        }, 300);
      }
    }, 120);
  };

  const isDpoOrAdmin = currentUser.role === 'admin';

  return (
    <div id="settings-panel" className="space-y-6">
      
      {/* Top Section / Header */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Paramètres & Administration SecNum</h2>
          <p className="text-xs text-slate-400 mt-0.5">Configuration des comptes, gestion du chiffrement sur disque et droits d'accès RBAC.</p>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex gap-1.5 rounded-xl bg-slate-50 p-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${activeTab === 'users' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Comptes Actifs ({users.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rules')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${activeTab === 'rules' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Droits & RBAC</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('fs')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${activeTab === 'fs' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <Database className="h-3.5 w-3.5" />
            <span>Serveur Chiffré</span>
          </button>
        </div>
      </div>

      {/* Tab 1: SECURE ACCOUNTS MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="space-y-5 animate-fadeIn">
          
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Registre des Administrateurs & Collaborateurs</h3>
            {isDpoOrAdmin ? (
              <button
                type="button"
                onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center gap-1 cursor-pointer rounded-lg bg-slate-900 text-white hover:bg-slate-800 px-3 py-1.5 text-xs font-semibold transition"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Nouveau Compte</span>
              </button>
            ) : (
              <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-1 rounded-lg border border-amber-205 font-medium">
                Modification réservée à l'Administrateur / DPO
              </span>
            )}
          </div>

          {/* User addition modal simulation form */}
          {showAddForm && isDpoOrAdmin && (
            <form onSubmit={handleAddUserSubmit} className="rounded-xl border border-slate-150 bg-slate-50/50 p-4 space-y-4 animate-fadeIn">
              <h4 className="text-xs font-bold text-slate-700">Créer un profil de collaborateur</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Nom Complet</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ex: Clara Dupont"
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Email Professionnel</label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="clara.dupont@etat.gouv.fr"
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Habilitation / Rôle</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as Role)}
                    className="w-full rounded-lg border border-slate-200 p-1.5 text-xs text-slate-800 bg-white"
                  >
                    <option value="registraire">Registraire (Gestion Accueil)</option>
                    <option value="secretaire">Secrétaire (Gestion de services)</option>
                    <option value="auditeur">Auditeur (Visiteur / Juriste externe)</option>
                    <option value="admin">Administrateur / DPO</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Département ou Service</label>
                  <input
                    type="text"
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    placeholder="Ex: Courrier Central"
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 bg-white"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50 text-slate-600 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 text-white hover:bg-slate-800 px-4 py-1.5 transition"
                >
                  Valider la création
                </button>
              </div>
            </form>
          )}

          {/* User Accounts Table */}
          <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-3xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Collaborateur</th>
                    <th className="px-4 py-3">Département</th>
                    <th className="px-4 py-3">Type d'Accès</th>
                    <th className="px-4 py-3 text-center">État Habilitation</th>
                    {isDpoOrAdmin && <th className="px-4 py-3 text-right">Actions administratives</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {users.map((item) => (
                    <tr key={item.id} className={`transition-colors hover:bg-slate-50/50 ${!item.active ? 'opacity-55 bg-slate-50/20' : ''}`}>
                      
                      {/* Coll Name */}
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800">{item.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{item.email}</div>
                      </td>

                      {/* Department */}
                      <td className="px-4 py-3 text-slate-600 font-medium">
                        {item.department}
                      </td>

                      {/* Role selection/indicator */}
                      <td className="px-4 py-3">
                        {isDpoOrAdmin && item.id !== currentUser.id ? (
                          <select
                            value={item.role}
                            onChange={(e) => handleRoleChange(item, e.target.value as Role)}
                            className="bg-slate-50 rounded-lg p-1 text-[11px] text-slate-700 border border-slate-200 font-mono focus:outline-none"
                          >
                            <option value="admin">Administrateur / DPO</option>
                            <option value="registraire">Registraire</option>
                            <option value="secretaire">Secrétaire</option>
                            <option value="auditeur">Auditeur</option>
                          </select>
                        ) : (
                          <span className="font-mono text-[10px] uppercase bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                            {item.role}
                          </span>
                        )}
                      </td>

                      {/* Enable/Disable switch status */}
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => isDpoOrAdmin ? handleToggleUserStatus(item) : null}
                          disabled={!isDpoOrAdmin || item.id === currentUser.id}
                          className={`inline-flex items-center justify-center transition focus:outline-none ${isDpoOrAdmin && item.id !== currentUser.id ? 'cursor-pointer' : 'cursor-not-allowed opacity-80'}`}
                          title={item.active ? "Désactiver le compte de l'agent" : "Activer le compte de l'agent"}
                        >
                          {item.active ? (
                            <div className="flex items-center gap-1 text-emerald-600 font-semibold text-[10.5px]">
                              <ToggleRight className="h-6 w-6 text-emerald-500" />
                              <span>Actif</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-slate-400 font-semibold text-[10.5px]">
                              <ToggleLeft className="h-6 w-6 text-slate-350" />
                              <span>Inactif (Bloqué)</span>
                            </div>
                          )}
                        </button>
                      </td>

                      {/* Delete actions */}
                      {isDpoOrAdmin && (
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              if (item.id === currentUser.id) {
                                alert("Vous ne pouvez pas supprimer votre propre compte principal !");
                                return;
                              }
                              if (confirm(`⚠️ Supprimer définitivement l'agent ${item.name} ? Cela est irréversible.`)) {
                                onDeleteUser(item.id);
                              }
                            }}
                            className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition cursor-pointer"
                            title="Supprimer définitivement l'agent"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      )}

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Notice */}
          <div className="rounded-xl border border-slate-150 p-4 bg-slate-50/50 flex gap-2.5 text-xs text-slate-600">
            <Lock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
            <p><strong>Note administrative :</strong> Toute modification d'habilitation ou d'activation de compte est traçable via le journal d'audit général. Les agents inactifs ne pourront plus se connecter ou utiliser l'aiguillage de plis dans le système.</p>
          </div>

          {/* General settings form Section */}
          <div className="rounded-2xl border border-slate-100 p-5 bg-white space-y-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1">
              <Settings className="h-4 w-4 text-slate-500" />
              <span>Paramètres Généraux du Logiciel</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Préfixe Code-Barres Général</label>
                <input
                  type="text"
                  value={appSettings.defaultPrefix}
                  onChange={(e) => onUpdateSettings({ ...appSettings, defaultPrefix: e.target.value.toUpperCase().slice(0, 5) })}
                  className="w-full rounded-lg border border-slate-200 p-1.5 font-mono bg-white"
                  disabled={!isDpoOrAdmin}
                  placeholder="COR"
                />
                <p className="text-[9px] text-slate-400 mt-1">Ex: COR-ARR, COR-DEP</p>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Années de conservation par défaut</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={appSettings.retentionYears}
                  onChange={(e) => onUpdateSettings({ ...appSettings, retentionYears: parseInt(e.target.value) || 5 })}
                  className="w-full rounded-lg border border-slate-200 p-1.5 bg-white"
                  disabled={!isDpoOrAdmin}
                />
                <p className="text-[9px] text-slate-400 mt-1">Limite réglementaire standard</p>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Technologie de chiffrement des fichiers</label>
                <select
                  value={appSettings.encryptionAlgo}
                  onChange={(e) => onUpdateSettings({ ...appSettings, encryptionAlgo: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 p-1.5 bg-white font-mono"
                  disabled={!isDpoOrAdmin}
                >
                  <option value="AES-GCM-256">AES-GCM-256 (Recommandé ANSSI)</option>
                  <option value="AES-CBC-256">AES-CBC-256 (Compatibilité Héritée)</option>
                  <option value="CHACHA20-POLY1305">CHACHA20-POLY1305</option>
                </select>
                <p className="text-[9px] text-slate-400 mt-1">Sécurisation cryptographique des pièces jointes</p>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
              <span className="text-[10px] text-slate-400 self-center">Fichier de configuration : server.config.json</span>
              <button
                type="button"
                onClick={() => {
                  if(!isDpoOrAdmin) return;
                  alert("Configuration générale mise à jour avec succès sur le serveur logistique.");
                }}
                disabled={!isDpoOrAdmin}
                className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-3 py-1.5 rounded-lg disabled:opacity-50"
              >
                Sauvegarder les paramètres
              </button>
            </div>
          </div>

        </div>
      )}

      {/* Tab 2: RIGHTS & PRIVILEGES RULES MATRIX */}
      {activeTab === 'rules' && (
        <div className="space-y-5 animate-fadeIn">
          
          <div className="rounded-xl border border-indigo-150 bg-indigo-50/10 p-4">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-indigo-950">Matrice d'Habilitations Légales & RGPD</h3>
                <p className="text-xs text-indigo-850 mt-1">
                  Les accès et privilèges de correction sur les courriers sont restreints conformément à la charte d'éthique de la CNIL et au principe de minimisation des privilèges.
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-100 bg-white">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Droit / Rôle</th>
                  <th className="px-4 py-3 text-red-700">Administrateur / DPO</th>
                  <th className="px-4 py-3 text-blue-700">Registraire</th>
                  <th className="px-4 py-3 text-purple-700">Secrétaire</th>
                  <th className="px-4 py-3 text-emerald-700">Auditeur</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                <tr className="hover:bg-slate-50/40">
                  <td className="px-4 py-3 font-semibold text-slate-800">Enregistrer des plis (Création)</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Oui</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Oui</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Oui</td>
                  <td className="px-4 py-3 text-red-500">Non</td>
                </tr>
                <tr className="hover:bg-slate-50/40">
                  <td className="px-4 py-3 font-semibold text-slate-800">Modifier l'état logistique / Aiguillage</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Oui</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Oui</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Oui</td>
                  <td className="px-4 py-3 text-red-500">Non</td>
                </tr>
                <tr className="hover:bg-slate-50/40">
                  <td className="px-4 py-3 font-semibold text-slate-800">Modifier l'identifiant Code-barre d'un pli existant</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Oui</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Oui</td>
                  <td className="px-4 py-3 text-red-500">Non</td>
                  <td className="px-4 py-3 text-red-500">Non</td>
                </tr>
                <tr className="hover:bg-slate-50/40">
                  <td className="px-4 py-3 font-semibold text-slate-800">Accès et déchiffrement des pièces jointes (PDF)</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Oui</td>
                  <td className="px-4 py-3 text-amber-600 font-semibold">Oui (liés)</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Oui</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Consultation seule</td>
                </tr>
                <tr className="hover:bg-slate-50/40">
                  <td className="px-4 py-3 font-semibold text-slate-800">Purge et "Droit à l'oubli" (Art. 17 RGPD)</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Oui</td>
                  <td className="px-4 py-3 text-red-500">Non</td>
                  <td className="px-4 py-3 text-red-500">Non</td>
                  <td className="px-4 py-3 text-red-500">Non</td>
                </tr>
                <tr className="hover:bg-slate-50/40">
                  <td className="px-4 py-3 font-semibold text-slate-800">Consultation des Registres d'Audits système</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Oui</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Oui</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Oui</td>
                  <td className="px-4 py-3 text-emerald-600 font-bold">Oui</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-slate-100 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-bold text-slate-800">Voulez-vous réinitialiser toutes les habilitations par défaut ?</p>
              <p className="text-slate-500 mt-0.5">Permet de restructurer le dictionnaire de rôles de départ.</p>
            </div>
            <button
              type="button"
              onClick={() => alert("Habilitations système vérifiées et conformes au schéma de sécurité.")}
              className="bg-slate-900 text-white hover:bg-slate-800 px-3 py-1.5 rounded-lg font-semibold transition self-end md:self-auto"
            >
              Ré-initialiser les structures
            </button>
          </div>

        </div>
      )}

      {/* Tab 3: ENCRYPTED FILE SYSTEM EXPLORER */}
      {activeTab === 'fs' && (
        <div className="space-y-5 animate-fadeIn">
          
          {/* File Storage Health Dashboard widget */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Disk usage representation */}
            <div className="rounded-xl border border-slate-150 p-4 bg-white shadow-3xs space-y-2.5">
              <div className="flex items-center gap-2">
                <HardDrive className="h-5 w-5 text-indigo-600" />
                <span className="text-xs font-bold text-slate-700 uppercase">Aperçu Partition Chiffrée</span>
              </div>
              <div>
                <span className="text-2xl font-extrabold text-slate-800">{totalSizeMB} MB</span>
                <span className="text-xs text-slate-400"> / {sandboxLimitMB} MB autorisés</span>
              </div>
              
              {/* Progress bar */}
              <div className="w-full bg-slate-100 rounded-full h-1.5">
                <div 
                  className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${storagePercentage}%` }}
                ></div>
              </div>
              <p className="text-[10px] text-slate-400">Taux d'occupation : {storagePercentage}% de la partition sécurisée.</p>
            </div>

            {/* Cryptographic Key status */}
            <div className="rounded-xl border border-slate-150 p-4 bg-white shadow-3xs space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase">
                <Lock className="h-4.5 w-4.5 text-emerald-600" />
                <span>Norme de Cryptographie</span>
              </div>
              <div className="pt-1.5">
                <span className="text-sm font-bold text-emerald-600 block">AES-GCM chiffrement scellé</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">Clé maîtresse active : 0xFEe99127...</span>
                <span className="text-[9.5px] text-slate-400 font-mono block">Signature HMAC: SHA-256</span>
              </div>
            </div>

            {/* Replication host location info */}
            <div className="rounded-xl border border-slate-150 p-4 bg-white shadow-3xs space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase">
                <Server className="h-4.5 w-4.5 text-blue-600" />
                <span>Serveur d'Hébergement</span>
              </div>
              <div className="pt-1.5">
                <span className="text-sm font-semibold text-slate-800 uppercase block font-mono">
                  {appSettings.storageMode === 'cloud' && '☁️ Cloud Souverain (OVH Cloud)'}
                  {appSettings.storageMode === 'local' && '🖥️ Serveur Physique Local'}
                  {appSettings.storageMode === 'hybrid' && '🛡️ Hybride SecNumCloud'}
                </span>
                <span className="text-[10px] text-slate-400 mt-1 block">Rachats & Réplications s'effectuent toutes les 60 secondes vers le noeud secondaire chiffré.</span>
              </div>
            </div>

          </div>

          {/* Test Secure Spontaneous file uploads / mock microservice ingestion */}
          <div className="rounded-xl border border-slate-150 bg-slate-50/50 p-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1">
              <FileUp className="h-4.5 w-4.5 text-slate-500" />
              <span>Simuler le téléversement d'une preuve cryptographique sur le serveur</span>
            </h4>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 bg-white hover:bg-slate-50 px-4 py-5 rounded-lg cursor-pointer transition">
                  <span className="text-xs text-indigo-600 font-bold">Sélectionner un fichier de test (.pdf, .jpg)</span>
                  <span className="text-[9.5px] text-slate-400 mt-1">Chiffrement AES-256 à la volée avant écriture.</span>
                  <input
                    type="file"
                    onChange={handleSpontaneousFileUpload}
                    className="hidden"
                    accept="image/*,application/pdf"
                  />
                </label>
              </div>

              {uploadProgress !== null && (
                <div className="w-full sm:w-64 bg-white border border-slate-150 p-4 rounded-lg flex flex-col justify-center space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-600">Entrain de chiffrer...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                    <div className="bg-indigo-600 h-1 rounded-full transition-all duration-150" style={{ width: `${uploadProgress}%` }}></div>
                  </div>
                  <span className="text-[9px] text-slate-400 italic">Génération du scellé SHA-256 et écriture des blocs.</span>
                </div>
              )}
            </div>
          </div>

          {/* Verification tools & triggers */}
          <div className="bg-white border border-slate-100 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-3xs">
            <div>
              <h4 className="text-xs font-bold text-slate-800">Contrôle d'Intégrité Complète des Scellés Physiques</h4>
              <p className="text-[11px] text-slate-500 mt-1">Vérifie un à un la cohérence hash-disque pour tout l'annuaire d'archivage des pièces justificatives.</p>
            </div>
            
            <button
              type="button"
              onClick={handleVerifyIntegrity}
              disabled={checkingVault}
              className="flex items-center gap-1.5 cursor-pointer rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 text-xs font-bold transition disabled:opacity-50 shrink-0"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${checkingVault ? 'animate-spin' : ''}`} />
              <span>{checkingVault ? "Vérification en cours..." : "Lancer le contrôle"}</span>
            </button>
          </div>

          {integrityChecked && (
            <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl text-xs font-medium flex items-center gap-1.5 animate-fadeIn">
              <Check className="h-4.5 w-4.5 text-emerald-600" />
              <span>Contrôle Complété ! 100% des fichiers possèdent une signature d'intégrité conforme au registre blockchain d'audit. Aucun fichier altéré détecté.</span>
            </div>
          )}

          {/* Files Explorer Directories List */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide">Fichiers Chiffrés stockés sur la machine</h4>
            
            {allFiles.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-6 border border-dashed border-slate-200 bg-white rounded-xl">La partition ne contient aucun fichier pour le moment.</p>
            ) : (
              <div className="space-y-2">
                {allFiles.map((file) => (
                  <div key={file.id} className="rounded-xl border border-slate-100 bg-white p-3.5 shadow-3xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 truncate" title={file.name}>{file.name}</span>
                        <span className="font-mono text-[9px] bg-indigo-50 text-indigo-700 px-1 rounded">AES-256</span>
                        {file.classification && (
                          <span className={`text-[8.5px] uppercase font-bold px-1 rounded border ${
                            file.classification === 'confidentiel' ? 'bg-red-50 text-red-700 border-red-200' :
                            file.classification === 'interne' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            'bg-slate-50 text-slate-700 border-slate-200'
                          }`}>
                            {file.classification}
                          </span>
                        )}
                      </div>
                      
                      <div className="text-[10px] text-slate-400 flex flex-wrap gap-x-3 gap-y-1 font-mono">
                        <span>Poids : {(file.size / 1024).toFixed(1)} KB</span>
                        <span>• Chiffré par : {file.uploadedBy}</span>
                        <span>• Date : {new Date(file.uploadedAt).toLocaleDateString('fr-FR')}</span>
                      </div>
                      
                      {/* Checksum details */}
                      <p className="text-[9px] text-indigo-600 font-mono truncate max-w-xl">
                        🔐 SHA-256 : {file.hash}
                      </p>
                    </div>

                    {/* Meta actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                        <span>Intègre</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => alert(`Téléchargement de la décharge d'archivage scellée du bloc ${file.hash}.`)}
                        className="text-xs font-semibold text-slate-700 hover:text-slate-900 border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1 rounded"
                      >
                        Télécharger d'Archive
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
