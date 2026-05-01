export type StrengthLabel = 'Very Weak' | 'Weak' | 'Fair' | 'Good' | 'Strong';
export type StatusLabel = 'Active' | 'Compromised' | 'Weak' | 'Reused';

export interface VaultEntry {
  id: string;
  siteName: string;
  siteUrl: string;
  username: string;
  email: string;
  password: string;
  category: string;
  tags: string[];
  strengthScore: number;
  strengthLabel: StrengthLabel;
  status: StatusLabel;
  has2fa: boolean;
  totpSecret?: string;
  notes?: string;
  customFields?: Array<{ label: string; value: string }>;
  lastUpdated: string;
  isFavorite: boolean;
}

export const vaultEntries: VaultEntry[] = [];