import { VaultEntry } from './vaultData';

export type VaultRow = {
  id: string;
  user_id: string;
  site_name: string;
  site_url: string | null;
  username: string | null;
  email: string | null;
  password: string;
  category: string;
  tags: string[] | null;
  notes: string | null;
  totp_secret: string | null;
  custom_fields: Array<{ label: string; value: string }> | null;
  is_favorite: boolean | null;
  last_updated: string | null;
};

function getScore(pw: string): number {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 14) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s, 4);
}

function getStrengthLabel(score: number): VaultEntry['strengthLabel'] {
  return (['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'] as const)[Math.min(score, 4)];
}

export function rowToVaultEntry(row: VaultRow): VaultEntry {
  const score = getScore(row.password);
  const status: VaultEntry['status'] = score < 2 ? 'Weak' : 'Active';
  const dateText = row.last_updated
    ? new Date(row.last_updated).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return {
    id: row.id,
    siteName: row.site_name,
    siteUrl: row.site_url || '',
    username: row.username || '',
    email: row.email || '',
    password: row.password,
    category: row.category || 'Work',
    tags: row.tags || [],
    strengthScore: score,
    strengthLabel: getStrengthLabel(score),
    status,
    has2fa: Boolean(row.totp_secret),
    totpSecret: row.totp_secret || undefined,
    notes: row.notes || undefined,
    customFields: row.custom_fields || [],
    lastUpdated: dateText,
    isFavorite: Boolean(row.is_favorite),
  };
}

export function vaultEntryToInsert(entry: VaultEntry, userId: string) {
  return {
    user_id: userId,
    site_name: entry.siteName,
    site_url: entry.siteUrl || null,
    username: entry.username || null,
    email: entry.email || null,
    password: entry.password,
    category: entry.category,
    tags: entry.tags,
    notes: entry.notes || null,
    totp_secret: entry.totpSecret || null,
    custom_fields: entry.customFields || [],
    is_favorite: entry.isFavorite,
  };
}

