export type NavSection =
  | 'dashboard'
  | 'inventory'
  | 'assessment'
  | 'recommendations'
  | 'history'
  | 'settings';

export type RiskLevel = 'High Risk' | 'Medium Risk' | 'Low Risk';

export type AlgorithmFamily =
  | 'Asymmetric (RSA)'
  | 'Asymmetric (ECC)'
  | 'Symmetric Cipher'
  | 'Hash / MAC'
  | 'Post-Quantum (NIST)';

export type UsageContext =
  | 'TLS / Key Exchange'
  | 'Digital Signatures'
  | 'Data at Rest'
  | 'Authentication / Tokens'
  | 'Integrity / Audit';

export type EnvironmentType =
  | 'Public Internet'
  | 'Partner Extranet'
  | 'Internal VPC'
  | 'Hardware / HSM';

export type DataShelfLife =
  | '< 1 Year'
  | '1–5 Years'
  | '5–10 Years'
  | '10+ Years';

export type MigrationStatus =
  | 'Unassigned'
  | 'Migration Planned'
  | 'Hybrid Deployed'
  | 'PQC Compliant';

export interface CryptoSystem {
  id: string;
  name: string;
  algorithm: string;
  family: AlgorithmFamily;
  usage: UsageContext;
  environment: EnvironmentType;
  shelfLife: DataShelfLife;
  risk: RiskLevel;
  assessedDate: string;
  assessedTimestamp: number;
  owner: string;
  migrationStatus: MigrationStatus;
  notes: string;
}

export interface AssessmentHistoryEntry {
  id: string;
  systemId: string;
  systemName: string;
  algorithm: string;
  previousRisk: RiskLevel | null;
  newRisk: RiskLevel;
  assessedDate: string;
  assessedTimestamp: number;
  analyst: string;
  trigger: string;
}

export interface PqcEvaluationResult {
  algorithm: string;
  family: AlgorithmFamily;
  risk: RiskLevel;
  quantumThreatVector: string;
  attackAlgorithm: "Shor's Algorithm" | "Grover's Algorithm" | 'Quantum-Resistant';
  classicalSecurityBits: number;
  quantumSecurityBits: number;
  hndlUrgency: 'Critical' | 'Elevated' | 'Low';
  recommendedStandard: string;
  recommendedAlgorithm: string;
  hybridOption: string;
  rationale: string;
  remediationSteps: string[];
}

export interface PqcStandardSpec {
  id: string;
  fipsCode: string;
  name: string;
  category: 'Key Encapsulation' | 'Digital Signature' | 'Symmetric / Hash';
  replaces: string[];
  securityLevel: string;
  keySizeSummary: string;
  summary: string;
  migrationNotes: string;
}

export interface WorkspaceSettings {
  analystName: string;
  analystInitials: string;
  analystRole: string;
  organizationName: string;
  complianceProfile: 'NIST Baseline' | 'NSA CNSA 2.0';
  treatAes128AsHighRisk: boolean;
  flagLongShelfLifeSymmetric: boolean;
  theme: 'light' | 'dark';
  dataModeLabel: string;
}
