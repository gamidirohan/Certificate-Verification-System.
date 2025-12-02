export interface Certificate {
  id: string;
  recipientName: string;
  role: string;
  issueDate: string;
  expiryDate?: string; // Optional for internships
  duration: string; // e.g. "June 2024 - August 2024"
  status: 'active' | 'revoked' | 'expired';
  issuer: {
    name: string;
    title: string;
    organization: string;
  };
  skills: string[];
  description: string;
}

export interface VerificationResult {
  isValid: boolean;
  certificate?: Certificate;
  error?: string;
  timestamp: string;
}

export enum ViewState {
  HOME,
  VERIFYING,
  RESULT,
  ADMIN_GENERATE
}