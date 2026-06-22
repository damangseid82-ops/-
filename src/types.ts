export type Role = 'admin' | 'registraire' | 'secretaire' | 'auditeur';

export type DocumentStatus = 'enregistre' | 'en_cours' | 'distribue' | 'traite' | 'archive';

export type MailDirection = 'arrivee' | 'depart';

export type MailPriority = 'standard' | 'prioritaire' | 'urgent';

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
  uploadedBy: string;
  hash: string; // Simulated SHA-256 for GDPR audit integrity
  contentUrl?: string; // Base64 data URL representing the secured archive
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: Role;
  action: string;
  documentId?: string;
  documentTitle?: string;
  details: string;
  ipAddress: string;
}

export interface MailItem {
  id: string; // Barcode tracker e.g., COR-ARR-2026-001
  barcodeValue: string; // Same as id
  title: string;
  sender: string;
  recipient: string;
  direction: MailDirection;
  type: 'courrier' | 'colis' | 'facture' | 'contrat' | 'recommandé' | 'autre';
  status: DocumentStatus;
  priority: MailPriority;
  createdAt: string;
  updatedAt: string;
  registeredBy: string; // user name
  registeredById: string; // user id
  assignedTo: string; // Service or Person
  description: string;
  attachments: Attachment[];
  history: {
    timestamp: string;
    action: string;
    user: string;
    details: string;
  }[];
  // RGPD fields
  containsPii: boolean;
  piiTypes?: string[]; // e.g. "email", "phone", "adresse"
  retentionPeriodYears: number; // e.g. 5 or 10
  securityClassification: 'public' | 'interne' | 'confidentiel';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
  active: boolean;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  createdAt: string;
  read: boolean;
  relatedDocId?: string;
}
