import React, { useState, useEffect } from 'react';
import { MailItem, User, AuditLog, Notification, DocumentStatus, MailDirection } from './types';
import { LocalDatabase, INITIAL_USERS } from './utils/dummyData';
import Header from './components/Header';
import Overview from './components/Overview';
import MailForm from './components/MailForm';
import BarcodeScanner from './components/BarcodeScanner';
import MailList from './components/MailList';
import MailDetail from './components/MailDetail';
import AuditTrail from './components/AuditTrail';
import SettingsPanel from './components/SettingsPanel';
import { 
  LayoutDashboard, 
  PlusCircle, 
  QrCode, 
  FolderSearch, 
  HeartHandshake, 
  ShieldCheck, 
  Menu, 
  X,
  FileText,
  Settings
} from 'lucide-react';

export default function App() {
  // DB States
  const [mails, setMails] = useState<MailItem[]>([]);
  const [audits, setAudits] = useState<AuditLog[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  
  // App parameters configuration settings
  const [appSettings, setAppSettings] = useState({
    defaultPrefix: 'COR',
    retentionYears: 10,
    encryptionAlgo: 'AES-GCM-256',
    storageMode: 'hybrid' as 'cloud' | 'local' | 'hybrid'
  });

  // Current active logged user simulator (RBAC)
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USERS[0]); // default Sophie Martin (Admin / DPO)
  
  // View Router State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'register' | 'scanner' | 'list' | 'audit_trail' | 'settings'>('dashboard');
  const [subDirection, setSubDirection] = useState<MailDirection>('arrivee');
  
  // Selected detail panel
  const [selectedMail, setSelectedMail] = useState<MailItem | null>(null);

  // Mobile navigation overlay
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Load database on start
  useEffect(() => {
    const loadedUsers = LocalDatabase.getUsers();
    setUsers(loadedUsers);
    
    // Auto-update currentUser based on loadedUsers if exists
    const match = loadedUsers.find(u => u.id === currentUser.id && u.active);
    if (match) {
      setCurrentUser(match);
    } else {
      const activeAdmin = loadedUsers.find(u => u.role === 'admin' && u.active);
      if (activeAdmin) {
        setCurrentUser(activeAdmin);
      } else {
        const firstActive = loadedUsers.find(u => u.active);
        if (firstActive) {
          setCurrentUser(firstActive);
        }
      }
    }

    setMails(LocalDatabase.getMails());
    setAudits(LocalDatabase.getAudits());
    setNotifications(LocalDatabase.getNotifications());

    const savedSettings = localStorage.getItem('cf_app_settings');
    if (savedSettings) {
      setAppSettings(JSON.parse(savedSettings));
    }
  }, []);

  // Sync state with localstorage when changes happen
  const updateMailsState = (newMails: MailItem[]) => {
    setMails(newMails);
    LocalDatabase.saveMails(newMails);
  };

  const updateAuditsState = (newAudits: AuditLog[]) => {
    setAudits(newAudits);
    LocalDatabase.saveAudits(newAudits);
  };

  const updateNotificationsState = (newNotifs: Notification[]) => {
    setNotifications(newNotifs);
    LocalDatabase.saveNotifications(newNotifs);
  };

  const updateUsersState = (newUsers: User[]) => {
    setUsers(newUsers);
    LocalDatabase.saveUsers(newUsers);
  };

  const handleAddUser = (userData: Omit<User, 'id'>) => {
    const newUser: User = {
      ...userData,
      id: 'usr-' + Date.now()
    };
    const updated = [...users, newUser];
    updateUsersState(updated);

    // Audit log
    const newAudit = LocalDatabase.addAuditLog(
      currentUser,
      'CREATION_COMPTE',
      undefined,
      undefined,
      `Création du compte utilisateur : Saisie de ${newUser.name} (${newUser.email}) - Rôle: ${newUser.role}`
    );
    updateAuditsState([newAudit, ...audits]);
  };

  const handleUpdateUser = (updatedUser: User) => {
    const updated = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    updateUsersState(updated);

    // If edited user is the current simulator, update currentUser too!
    if (currentUser.id === updatedUser.id) {
      setCurrentUser(updatedUser);
    }

    // Audit log
    const newAudit = LocalDatabase.addAuditLog(
      currentUser,
      'MODIFICATION_COMPTE',
      undefined,
      undefined,
      `Modification du profil de ${updatedUser.name} : Rôle ${updatedUser.role} - Actif: ${updatedUser.active}`
    );
    updateAuditsState([newAudit, ...audits]);
  };

  const handleDeleteUser = (userId: string) => {
    const target = users.find(u => u.id === userId);
    const updated = users.filter(u => u.id !== userId);
    updateUsersState(updated);

    // Audit log
    const newAudit = LocalDatabase.addAuditLog(
      currentUser,
      'SUPPRESSION_COMPTE',
      undefined,
      undefined,
      `Destruction définitive du compte de l'agent : ${target?.name || userId}`
    );
    updateAuditsState([newAudit, ...audits]);
  };

  const handleUpdateSettings = (newSettings: any) => {
    setAppSettings(newSettings);
    localStorage.setItem('cf_app_settings', JSON.stringify(newSettings));

    // Audit log
    const newAudit = LocalDatabase.addAuditLog(
      currentUser,
      'MUTATION_PARAMETRES',
      undefined,
      undefined,
      `Mise à jour des règles globales du serveur : Préfixe=${newSettings.defaultPrefix}, Rétention=${newSettings.retentionYears} ans, Algo=${newSettings.encryptionAlgo}`
    );
    updateAuditsState([newAudit, ...audits]);
  };

  // Mark single alert as read
  const handleMarkNotificationRead = (id: string) => {
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    updateNotificationsState(updated);
  };

  // Add new Mail in real-time database
  const handleSaveMail = (mailData: any) => {
    const newMail: MailItem = {
      id: mailData.id || `COR-${mailData.direction === 'arrivee' ? 'ARR' : 'DEP'}-${2026}-${Math.floor(1000 + Math.random() * 9000)}`,
      barcodeValue: mailData.id,
      title: mailData.title,
      sender: mailData.sender,
      recipient: mailData.recipient,
      direction: mailData.direction,
      type: mailData.type,
      status: mailData.status as DocumentStatus,
      priority: mailData.priority,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      registeredBy: currentUser.name,
      registeredById: currentUser.id,
      assignedTo: mailData.assignedTo,
      description: mailData.description,
      attachments: mailData.attachments,
      history: [
        {
          timestamp: new Date().toISOString(),
          action: 'Enregistrement Initial',
          user: currentUser.name,
          details: `Ajout du document dans la base de données. Attribution du n° de suivi code-barre ${mailData.id || ''}`
        }
      ],
      containsPii: mailData.containsPii,
      piiTypes: mailData.piiTypes,
      retentionPeriodYears: mailData.retentionPeriodYears,
      securityClassification: mailData.securityClassification
    };

    // Append to live list
    const updatedMails = [newMail, ...mails];
    updateMailsState(updatedMails);

    // Create Audit Log of registration
    const newAudit = LocalDatabase.addAuditLog(
      currentUser,
      'CREATION_DOCUMENT',
      newMail.id,
      newMail.title,
      `Création du pli ${newMail.id} (${newMail.direction}). Mesures de cryptage scellées.`
    );
    updateAuditsState([newAudit, ...audits]);

    // Dispatch system notification if priority is urgent
    if (newMail.priority === 'urgent') {
      const newNotif: Notification = {
        id: 'not-' + Date.now(),
        title: '🔥 Courrier Urgent Enregistré : ' + newMail.id,
        message: `Le courrier "${newMail.title}" nécessite un suivi immédiat par le service ${newMail.assignedTo}.`,
        type: 'error',
        createdAt: new Date().toISOString(),
        read: false,
        relatedDocId: newMail.id
      };
      updateNotificationsState([newNotif, ...notifications]);
    }

    // Redirect to list
    setActiveTab('list');
  };

  // Change mail status (Aiguillage - RBAC secured inside MailDetail)
  const handleUpdateStatus = (id: string, state: DocumentStatus, text: string) => {
    const updated = mails.map(m => {
      if (m.id === id) {
        return {
          ...m,
          status: state,
          updatedAt: new Date().toISOString(),
          history: [
            {
              timestamp: new Date().toISOString(),
              action: `Changement Statut: ${state}`,
              user: currentUser.name,
              details: text
            },
            ...m.history
          ]
        };
      }
      return m;
    });

    updateMailsState(updated);

    // Also update selected mail detail
    const currentSelected = updated.find(m => m.id === id);
    if (currentSelected) {
      setSelectedMail(currentSelected);
    }

    // Keep Audit Log
    const newAudit = LocalDatabase.addAuditLog(
      currentUser,
      'MIS_A_JOUR_STATUT',
      id,
      currentSelected?.title || '',
      `Déplacement logistique du colis/pli. Statut actualisé à : ${state}. Note : ${text}`
    );
    updateAuditsState([newAudit, ...audits]);

    // Broadcast success alert
    const newNotif: Notification = {
      id: 'not-' + Date.now(),
      title: '📦 Acheminement actualisé',
      message: `Le pli ${id} est passé au statut [${state.toUpperCase()}] par ${currentUser.name}.`,
      type: 'success',
      createdAt: new Date().toISOString(),
      read: false,
      relatedDocId: id
    };
    updateNotificationsState([newNotif, ...notifications]);
  };

  // Delete Mail (Restricted strictly to DPO / Admin role)
  const handleDeleteMail = (id: string) => {
    if (currentUser.role !== 'admin') {
      alert("Erreur de privilèges : Vous devez être Administrateur (DPO) pour purger un document du registre de suivi.");
      return;
    }

    const mailToDelete = mails.find(m => m.id === id);
    const updatedMails = mails.filter(m => m.id !== id);
    updateMailsState(updatedMails);
    setSelectedMail(null);

    // GDPR compliant audit delete
    const newAudit = LocalDatabase.addAuditLog(
      currentUser,
      'SUPPRESSION_DEFINITIVE',
      id,
      mailToDelete?.title || '',
      `Suppression définitive de la fiche courrier et de ses métadonnées de la base active de l'entreprise.`
    );
    updateAuditsState([newAudit, ...audits]);
  };

  // Trigger GDPR "Droit à l'oubli" (Article 17) to purge personal fields while keeping tracking ID structural
  const handleRightToErasure = (id: string) => {
    if (currentUser.role !== 'admin') {
      alert("Action refusée. Seul le Délégué à la Protection des Données (DPO) / Admin peut appliquer le droit d'effacement RGPD.");
      return;
    }

    const updated = mails.map(m => {
      if (m.id === id) {
        return {
          ...m,
          title: "📂 [DONNÉES SUPPRIMÉES - CONFORME COMPLIANCE RGPD ART. 17]",
          sender: "[EFFACÉ - DROIT À L'OUBLI]",
          recipient: "[EFFACÉ - DROIT À L'OUBLI]",
          description: "La personne concernée par ce courrier physique a invoqué son Droit d'effacement (Article 17 du RGPD). Toutes les pièces jointes numériques chiffrées associées et données nominatives d'adresse et de contact ont été purgées définitivement du serveur.",
          attachments: [],
          containsPii: false,
          piiTypes: [],
          retentionPeriodYears: 0,
          history: [
            {
              timestamp: new Date().toISOString(),
              action: 'INVOQUÉ: DROIT À L\'EFFACEMENT (RGPD)',
              user: `${currentUser.name} (DPO)`,
              details: "Action d'effacement définitif de toutes les données sensibles et pièces jointes."
            },
            ...m.history
          ]
        };
      }
      return m;
    });

    updateMailsState(updated);

    const currentSelected = updated.find(m => m.id === id);
    if (currentSelected) {
      setSelectedMail(currentSelected);
    }

    // Explicit security logging
    const newAudit = LocalDatabase.addAuditLog(
      currentUser,
      'RGPD_EFFACEMENT_PII',
      id,
      "Droit à l'oubli invoqué",
      `Shredding / Effacement irréversible des fichiers scannés et des métadonnées du courrier ${id} suite à requête utilisateur.`
    );
    updateAuditsState([newAudit, ...audits]);
  };

  // Update Mail ID (Change tracking number for an existing item and trace)
  const handleUpdateMailId = (oldId: string, newId: string) => {
    if (currentUser.role !== 'admin' && currentUser.role !== 'registraire') {
      alert("Erreur de privilèges : Vous devez être Administrateur ou Registraire pour modifier un identifiant existant.");
      return;
    }

    const codeExists = mails.some(m => m.id === newId);
    if (codeExists) {
      alert(`Erreur : L'identifiant [${newId}] est déjà attribué à un autre document.`);
      return;
    }

    const updated = mails.map(m => {
      if (m.id === oldId) {
        return {
          ...m,
          id: newId,
          barcodeValue: newId,
          updatedAt: new Date().toISOString(),
          history: [
            {
              timestamp: new Date().toISOString(),
              action: `Mutation Identifiant`,
              user: currentUser.name,
              details: `Modification manuelle de l'identifiant unique : de [${oldId}] à [${newId}]`
            },
            ...m.history
          ]
        };
      }
      return m;
    });

    updateMailsState(updated);

    const currentSelected = updated.find(m => m.id === newId);
    if (currentSelected) {
      setSelectedMail(currentSelected);
    }

    // Add explicit audit log
    const newAudit = LocalDatabase.addAuditLog(
      currentUser,
      'MUTATION_IDENTIFIANT',
      newId,
      currentSelected?.title || '',
      `Mutation de l'identifiant de suivi. Ancienne valeur: [${oldId}] -> Nouvelle valeur: [${newId}].`
    );
    updateAuditsState([newAudit, ...audits]);

    // Dispatch system notification
    const newNotif: Notification = {
      id: 'not-' + Date.now(),
      title: '🏷️ Identifiant Modifié',
      message: `L'identifiant du pli ${oldId} a été changé en ${newId} par ${currentUser.name}.`,
      type: 'info',
      createdAt: new Date().toISOString(),
      read: false,
      relatedDocId: newId
    };
    updateNotificationsState([newNotif, ...notifications]);
  };

  // Shortcut from barcode scanning match
  const handleBarcodeMatchFound = (mailItem: MailItem) => {
    setSelectedMail(mailItem);
    setActiveTab('list');
  };

  return (
    <div id="full-app-root" className="min-h-screen bg-slate-55/35 flex flex-col font-sans text-slate-800 antialiased select-none">
      
      {/* Top Banner indicating RGPD state */}
      <div className="bg-slate-900 border-b border-indigo-950 text-white py-2 px-4 text-center text-xs flex items-center justify-center gap-1.5 font-mono">
        <ShieldCheck className="h-4 w-4 text-emerald-400" />
        <span>Portail Interne de Suivi Logistique Rattaché CNIL • Chiffré AES-GCM • Conforme RGPD</span>
      </div>

      {/* Primary Application Header with RBAC Switchers */}
      <Header 
        currentUser={currentUser} 
        onUserChange={setCurrentUser} 
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
        users={users}
      />

      <div className="flex-1 mx-auto w-full max-w-7xl flex flex-col md:flex-row gap-6 p-4 sm:p-6 lg:p-8">
        
        {/* Navigation Sidebar controls */}
        <aside className="w-full md:w-64 shrink-0">
          
          {/* Mobile navigation toggle */}
          <div className="flex items-center justify-between p-3 border border-slate-150 rounded-xl bg-white md:hidden shadow-3xs mb-4">
            <span className="text-xs font-semibold text-slate-600">Menu Logiciel</span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-lg border border-slate-200.text-slate-700 bg-slate-50 hover:bg-slate-100 transition-colors"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>

          {/* Sidebar Menu Links (Responsive hides on mobile unless opened) */}
          <nav className={`md:flex flex-col gap-1.5 ${mobileMenuOpen ? 'flex' : 'hidden'} md:block bg-white p-3 border border-slate-100 md:border-none md:bg-transparent rounded-xl md:p-0`}>
            
            <button
              type="button"
              onClick={() => { setActiveTab('dashboard'); setSelectedMail(null); setMobileMenuOpen(false); }}
              className={`flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-semibold cursor-pointer transition-all ${activeTab === 'dashboard' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Tableau de Bord</span>
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('register'); setSubDirection('arrivee'); setSelectedMail(null); setMobileMenuOpen(false); }}
              className={`flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-semibold cursor-pointer transition-all ${activeTab === 'register' && subDirection === 'arrivee' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <PlusCircle className="h-4 w-4" />
              <span>Enregistrer Arrivée</span>
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('register'); setSubDirection('depart'); setSelectedMail(null); setMobileMenuOpen(false); }}
              className={`flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-semibold cursor-pointer transition-all ${activeTab === 'register' && subDirection === 'depart' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <PlusCircle className="h-4 w-4 text-sky-500" />
              <span>Enregistrer Départ</span>
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('scanner'); setSelectedMail(null); setMobileMenuOpen(false); }}
              className={`flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-semibold cursor-pointer transition-all ${activeTab === 'scanner' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <QrCode className="h-4 w-4" />
              <span>Station Code-barres</span>
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('list'); setMobileMenuOpen(false); }}
              className={`flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-semibold cursor-pointer transition-all ${activeTab === 'list' && !selectedMail ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <FolderSearch className="h-4 w-4" />
              <span>Registre / Exports</span>
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('audit_trail'); setSelectedMail(null); setMobileMenuOpen(false); }}
              className={`flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-semibold cursor-pointer transition-all ${activeTab === 'audit_trail' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <FileText className="h-4 w-4 text-indigo-500" />
              <span>Registres d'Audit GDPR</span>
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('settings'); setSelectedMail(null); setMobileMenuOpen(false); }}
              className={`flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-semibold cursor-pointer transition-all ${activeTab === 'settings' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <Settings className="h-4 w-4 text-slate-500" />
              <span>Paramètres SecNum</span>
            </button>

            {/* Quick Helper Reference Indicator */}
            <div className="mt-8 rounded-xl border border-dashed border-slate-200 p-4 space-y-2 text-[11px] text-slate-500">
              <span className="font-bold text-slate-700 block">💡 Guide Démo :</span>
              <p>Changez le <strong>Rôle utilisateur</strong> en haut à droite pour tester les barrières de confidentialités :</p>
              <ul className="list-disc pl-3 text-[10px] space-y-1">
                <li><strong>Admin :</strong> Accès total + purge RGPD.</li>
                <li><strong>Registraire :</strong> Peut enregistrer et scanner les colis.</li>
                <li><strong>Secrétaire :</strong> Peut modifier les statuts de distribution d'un courrier.</li>
                <li><strong>Auditeur :</strong> Lecture seule pour audit ou contrôle interne.</li>
              </ul>
            </div>

          </nav>
        </aside>

        {/* Primary View routers */}
        <main className="flex-1 min-w-0 bg-white border border-slate-100 rounded-2xl p-5 shadow-3xs">
          
          {/* If a mail sheet is actively selected, show its tracking detail side drawer */}
          {selectedMail ? (
            <div className="animate-fadeIn">
              <button
                type="button"
                onClick={() => setSelectedMail(null)}
                className="mb-4 text-xs font-semibold text-indigo-700 hover:underline flex items-center gap-1 cursor-pointer"
              >
                ← Retour au registre des documents
              </button>
              
              <MailDetail
                mail={selectedMail}
                currentUser={currentUser}
                onClose={() => setSelectedMail(null)}
                onUpdateStatus={handleUpdateStatus}
                onTriggerRightToErasure={handleRightToErasure}
                onUpdateMailId={handleUpdateMailId}
              />
            </div>
          ) : (
            <div className="animate-fadeIn">
              {activeTab === 'dashboard' && (
                <Overview 
                  mails={mails} 
                  onNavigateToList={(filterStatus) => {
                    setActiveTab('list');
                  }}
                  onNavigateToRegister={(dir) => {
                    setSubDirection(dir);
                    setActiveTab('register');
                  }}
                />
              )}

              {activeTab === 'register' && (
                <MailForm 
                  currentUser={currentUser} 
                  initialDirection={subDirection}
                  onSave={handleSaveMail}
                  onCancel={() => setActiveTab('dashboard')}
                />
              )}

              {activeTab === 'scanner' && (
                <BarcodeScanner 
                  mails={mails} 
                  onMailFound={handleBarcodeMatchFound}
                  onNavigateToRegister={() => {
                    setSubDirection('arrivee');
                    setActiveTab('register');
                  }}
                />
              )}

              {activeTab === 'list' && (
                <MailList 
                  mails={mails}
                  currentUser={currentUser}
                  onSelectMail={setSelectedMail}
                  onDeleteMail={handleDeleteMail}
                />
              )}

              {activeTab === 'audit_trail' && (
                <AuditTrail logs={audits} />
              )}

              {activeTab === 'settings' && (
                <SettingsPanel 
                  currentUser={currentUser}
                  users={users}
                  onAddUser={handleAddUser}
                  onUpdateUser={handleUpdateUser}
                  onDeleteUser={handleDeleteUser}
                  mails={mails}
                  appSettings={appSettings}
                  onUpdateSettings={handleUpdateSettings}
                />
              )}
            </div>
          )}

        </main>
      </div>

      {/* Footer copyright */}
      <footer id="app-footer" className="mt-auto border-t border-slate-100 bg-white/50 py-4 text-center text-xs text-slate-400 font-mono">
        <p>© 2026 Bureau National Logistique • Conforme Règlementation Européenne n° 2016/679 (RGPD)</p>
      </footer>

    </div>
  );
}
