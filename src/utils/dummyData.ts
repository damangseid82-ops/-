import { MailItem, User, AuditLog, Notification } from '../types';

export const INITIAL_USERS: User[] = [
  { id: 'usr-1', name: 'Sophie Martin', email: 'sophie.martin@entreprise.fr', role: 'admin', department: 'Direction Générale', active: true },
  { id: 'usr-2', name: 'Jean Dupont', email: 'jean.dupont@entreprise.fr', role: 'registraire', department: 'Logistique / Accueil', active: true },
  { id: 'usr-3', name: 'Amélie Laurent', email: 'amelie.laurent@entreprise.fr', role: 'secretaire', department: 'Ressources Humaines', active: true },
  { id: 'usr-4', name: 'Lucas Bernard', email: 'lucas.bernard@entreprise.fr', role: 'auditeur', department: 'Conformité & Juridique', active: true }
];

export const INITIAL_MAILS: MailItem[] = [
  {
    id: 'ARR-2026-1052',
    barcodeValue: 'ARR-2026-1052',
    title: 'Contrat d\'embauche signé - Jean Moreau',
    sender: 'Jean Moreau (Candidat)',
    recipient: 'Amélie Laurent (RH)',
    direction: 'arrivee',
    type: 'contrat',
    status: 'en_cours',
    priority: 'prioritaire',
    createdAt: '2026-06-21T09:15:00Z',
    updatedAt: '2026-06-22T08:30:00Z',
    registeredBy: 'Jean Dupont',
    registeredById: 'usr-2',
    assignedTo: 'Service RH',
    description: 'Contrat de travail de M. Moreau signé avec toutes les pièces justificatives d\'embauche.',
    attachments: [
      {
        id: 'att-1',
        name: 'contrat_travail_signe_moreau.pdf',
        size: 1450200,
        type: 'application/pdf',
        uploadedAt: '2026-06-21T09:17:00Z',
        uploadedBy: 'Jean Dupont',
        hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
      }
    ],
    history: [
      { timestamp: '2026-06-21T09:15:00Z', action: 'Enregistrement', user: 'Jean Dupont', details: 'Courrier arrivant enregistré avec succès dans le système.' },
      { timestamp: '2026-06-21T11:40:00Z', action: 'Scan Code-Barres', user: 'Jean Dupont', details: 'Vérification physique par scannage du code barres local ARR-2026-1052.' },
      { timestamp: '2026-06-22T08:30:00Z', action: 'Attribution', user: 'Sophie Martin', details: 'Courrier attribué au Service RH pour traitement final.' }
    ],
    containsPii: true,
    piiTypes: ['email', 'adresse', 'téléphone'],
    retentionPeriodYears: 5,
    securityClassification: 'confidentiel'
  },
  {
    id: 'DEP-2026-2101',
    barcodeValue: 'DEP-2026-2101',
    title: 'Notification de renouvellement de bail commercial',
    sender: 'Direction Générale (Sophie Martin)',
    recipient: 'SCI Paris Centre (Bailleur)',
    direction: 'depart',
    type: 'recommandé',
    status: 'distribue',
    priority: 'urgent',
    createdAt: '2026-06-20T14:30:00Z',
    updatedAt: '2026-06-22T10:00:00Z',
    registeredBy: 'Sophie Martin',
    registeredById: 'usr-1',
    assignedTo: 'SCI Paris Centre',
    description: 'Lettre recommandée avec accusé de réception pour renouvellement du bail commercial.',
    attachments: [
      {
        id: 'att-2',
        name: 'courrier_renouvellement_bail_2026.pdf',
        size: 852000,
        type: 'application/pdf',
        uploadedAt: '2026-06-20T14:35:00Z',
        uploadedBy: 'Sophie Martin',
        hash: '7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069'
      }
    ],
    history: [
      { timestamp: '2026-06-20T14:30:00Z', action: 'Enregistrement', user: 'Sophie Martin', details: 'Génération du numéro de suivi départ DEP-2026-2101.' },
      { timestamp: '2026-06-20T16:00:00Z', action: 'Expédition', user: 'Jean Dupont', details: 'Remise au transporteur postal. Numéro de recommandé inséré.' },
      { timestamp: '2026-06-22T10:00:00Z', action: 'Traitement', user: 'Jean Dupont', details: 'Accusé de réception scanné et rattaché au courrier.' }
    ],
    containsPii: false,
    retentionPeriodYears: 10,
    securityClassification: 'interne'
  },
  {
    id: 'ARR-2026-1053',
    barcodeValue: 'ARR-2026-1053',
    title: 'Facture Fournisseur #FR-98745 - DataCloud',
    sender: 'DataCloud Europe SAS',
    recipient: 'Service Comptabilité',
    direction: 'arrivee',
    type: 'facture',
    status: 'enregistre',
    priority: 'standard',
    createdAt: '2026-06-22T08:00:00Z',
    updatedAt: '2026-06-22T08:00:00Z',
    registeredBy: 'Jean Dupont',
    registeredById: 'usr-2',
    assignedTo: 'Service Comptabilité',
    description: 'Facture mensuelle d\'hébergement d\'infrastructure Cloud.',
    attachments: [
      {
        id: 'att-3',
        name: 'facture_datacloud_98745.pdf',
        size: 345000,
        type: 'application/pdf',
        uploadedAt: '2026-06-22T08:02:00Z',
        uploadedBy: 'Jean Dupont',
        hash: 'f5a89b883011c750b33b006c7e28328c6827a1ae4649b934ca495991b7852b85a'
      }
    ],
    history: [
      { timestamp: '2026-06-22T08:00:00Z', action: 'Enregistrement', user: 'Jean Dupont', details: 'Facture arrivante scannée à l\'accueil.' }
    ],
    containsPii: false,
    retentionPeriodYears: 10,
    securityClassification: 'interne'
  },
  {
    id: 'ARR-2026-1054',
    barcodeValue: 'ARR-2026-1054',
    title: 'Mise en demeure confidentielle - Avocats associés',
    sender: 'Cabinet d\'Avocats LegisPlus',
    recipient: 'Sophie Martin (Directrice)',
    direction: 'arrivee',
    type: 'autre',
    status: 'en_cours',
    priority: 'urgent',
    createdAt: '2026-06-22T08:45:00Z',
    updatedAt: '2026-06-22T09:00:00Z',
    registeredBy: 'Jean Dupont',
    registeredById: 'usr-2',
    assignedTo: 'Direction Générale',
    description: 'Courrier portant la mention STRICTEMENT CONFIDENTIEL sous pli fermé.',
    attachments: [],
    history: [
      { timestamp: '2026-06-22T08:45:00Z', action: 'Enregistrement', user: 'Jean Dupont', details: 'Courrier délicat scanné à l\'accueil sans ouverture de l\'enveloppe.' },
      { timestamp: '2026-06-22T09:00:00Z', action: 'Sécurisation', user: 'Jean Dupont', details: 'Vecteur sécurisé. Placé dans le coffre RH pour retrait physique direct.' }
    ],
    containsPii: true,
    piiTypes: ['nom', 'adresse', 'détails_juridiques'],
    retentionPeriodYears: 5,
    securityClassification: 'confidentiel'
  },
  {
    id: 'DEP-2026-2102',
    barcodeValue: 'DEP-2026-2102',
    title: 'Envoi des Bilans Annuels aux actionnaires',
    sender: 'Service Administratif',
    recipient: 'Membres du Conseil d\'Administration',
    direction: 'depart',
    type: 'autre',
    status: 'enregistre',
    priority: 'standard',
    createdAt: '2026-06-22T10:15:00Z',
    updatedAt: '2026-06-22T10:15:00Z',
    registeredBy: 'Amélie Laurent',
    registeredById: 'usr-3',
    assignedTo: 'Membres du Conseil',
    description: 'Envoi trimestriel des bilans validés par le commissaire aux comptes.',
    attachments: [],
    history: [
      { timestamp: '2026-06-22T10:15:00Z', action: 'Enregistrement', user: 'Amélie Laurent', details: 'Enregistrement initial du courrier de départ groupé.' }
    ],
    containsPii: true,
    piiTypes: ['adresse', 'email'],
    retentionPeriodYears: 10,
    securityClassification: 'interne'
  }
];

export const INITIAL_AUDITS: AuditLog[] = [
  {
    id: 'aud-1',
    timestamp: '2026-06-20T14:30:00Z',
    userId: 'usr-1',
    userName: 'Sophie Martin',
    userRole: 'admin',
    action: 'CREATION_DOCUMENT',
    documentId: 'DEP-2026-2101',
    documentTitle: 'Notification de renouvellement de bail commercial',
    details: 'Création du courrier de départ prioritaire et génération automatique du code-barres DEP-2026-2101.',
    ipAddress: '192.168.1.10'
  },
  {
    id: 'aud-2',
    timestamp: '2026-06-21T09:15:00Z',
    userId: 'usr-2',
    userName: 'Jean Dupont',
    userRole: 'registraire',
    action: 'CREATION_DOCUMENT',
    documentId: 'ARR-2026-1052',
    documentTitle: 'Contrat d\'embauche signé - Jean Moreau',
    details: 'Enregistrement et archivage sécurisé du pli d\'arrivée contenant des données personnelles (PII). Classification : Confidentiel.',
    ipAddress: '192.168.1.15'
  },
  {
    id: 'aud-3',
    timestamp: '2026-06-22T08:45:00Z',
    userId: 'usr-2',
    userName: 'Jean Dupont',
    userRole: 'registraire',
    action: 'SECURISATION_RGPD',
    documentId: 'ARR-2026-1054',
    documentTitle: 'Mise en demeure confidentielle - Avocats associés',
    details: 'Saisie et sécurisation RGPD. Masquage automatique des pièces jointes et verrouillage d\'accès uniquement aux administrateurs.',
    ipAddress: '192.168.1.15'
  }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'not-1',
    title: 'Nouveau Courrier Urgent Reçu',
    message: 'Le courrier ARR-2026-1054 "Mise en demeure confidentielle" exige votre attention immédiate.',
    type: 'error',
    createdAt: '2026-06-22T08:46:00Z',
    read: false,
    relatedDocId: 'ARR-2026-1054'
  },
  {
    id: 'not-2',
    title: 'Contrat RH assigné',
    message: 'Le contrat de Jean Moreau (ARR-2026-1052) a été transféré au service RH.',
    type: 'info',
    createdAt: '2026-06-22T08:30:00Z',
    read: true,
    relatedDocId: 'ARR-2026-1052'
  }
];

// LocalDatabase helper object containing state operations
export class LocalDatabase {
  static getUsers(): User[] {
    const data = localStorage.getItem('cf_users');
    if (!data) {
      localStorage.setItem('cf_users', JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    return JSON.parse(data);
  }

  static saveUsers(users: User[]) {
    localStorage.setItem('cf_users', JSON.stringify(users));
  }

  static getMails(): MailItem[] {
    const data = localStorage.getItem('cf_mails');
    if (!data) {
      localStorage.setItem('cf_mails', JSON.stringify(INITIAL_MAILS));
      return INITIAL_MAILS;
    }
    return JSON.parse(data);
  }

  static saveMails(mails: MailItem[]) {
    localStorage.setItem('cf_mails', JSON.stringify(mails));
  }

  static getAudits(): AuditLog[] {
    const data = localStorage.getItem('cf_audits');
    if (!data) {
      localStorage.setItem('cf_audits', JSON.stringify(INITIAL_AUDITS));
      return INITIAL_AUDITS;
    }
    return JSON.parse(data);
  }

  static saveAudits(audits: AuditLog[]) {
    localStorage.setItem('cf_audits', JSON.stringify(audits));
  }

  static getNotifications(): Notification[] {
    const data = localStorage.getItem('cf_notifications');
    if (!data) {
      localStorage.setItem('cf_notifications', JSON.stringify(INITIAL_NOTIFICATIONS));
      return INITIAL_NOTIFICATIONS;
    }
    return JSON.parse(data);
  }

  static saveNotifications(notifications: Notification[]) {
    localStorage.setItem('cf_notifications', JSON.stringify(notifications));
  }

  static addAuditLog(
    user: User, 
    action: string, 
    docId: string | undefined, 
    docTitle: string | undefined, 
    details: string
  ) {
    const audits = this.getAudits();
    const newLog: AuditLog = {
      id: 'aud-' + Date.now(),
      timestamp: new Date().toISOString(),
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action,
      documentId: docId,
      documentTitle: docTitle,
      details,
      ipAddress: '192.168.1.' + Math.floor(10 + Math.random() * 90)
    };
    audits.unshift(newLog); // Put latest on top
    this.saveAudits(audits);
    return newLog;
  }
}
