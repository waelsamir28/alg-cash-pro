export const SECRET_SALT = 'ALTAJER_PRO_WAEL_2026';

async function sha256Hex(input: string): Promise<string> {
  const enc = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join('');
}

export async function hmacSha256Hex(message: string, secret = SECRET_SALT): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join('');
}

export async function generateMachineId(): Promise<string> {
  const fingerprint = [
    navigator.userAgent || 'WIN',
    navigator.language || 'ar',
    screen.width,
    screen.height,
    screen.colorDepth,
    Intl.DateTimeFormat().resolvedOptions().timeZone || 'Cairo',
    'ALG-CASH-PRO-WAEL',
  ].join('|');
  const hex = await sha256Hex(fingerprint);
  return `${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}`;
}

export async function computeLicenseKey(
  machineId: string,
  tag: string
): Promise<string> {
  const normalizedId = machineId.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const payload = `${normalizedId}|${tag}|${SECRET_SALT}`;
  const hash = await hmacSha256Hex(payload, SECRET_SALT);
  return `${tag}-${hash.slice(0, 4)}-${hash.slice(4, 8)}-${hash.slice(8, 12)}-${hash.slice(12, 16)}`;
}

export async function validateLicenseKey(
  machineId: string,
  keyInput: string
): Promise<{ valid: boolean; type?: 'LIFE' | 'YEAR'; expiresAt?: string }> {
  const cleanKey = keyInput.trim().toUpperCase();
  if (!cleanKey.includes('-')) return { valid: false };
  const parts = cleanKey.split('-');
  const tag = parts[0];

  if (tag === 'LIFE') {
    const expected = await computeLicenseKey(machineId, 'LIFE');
    if (cleanKey === expected) {
      return { valid: true, type: 'LIFE' };
    }
    return { valid: false };
  }

  if (/^Y\d{4}$/.test(tag)) {
    const expYear = parseInt(tag.slice(1), 10);
    const expected = await computeLicenseKey(machineId, tag);
    if (cleanKey === expected && expYear >= new Date().getFullYear()) {
      return {
        valid: true,
        type: 'YEAR',
        expiresAt: `${expYear}-12-31`,
      };
    }
  }

  return { valid: false };
}

export function getTrialDaysLeft(trialStartDateIso: string, maxDays = 15): number {
  const start = new Date(trialStartDateIso).getTime();
  const now = Date.now();
  const elapsedDays = Math.floor((now - start) / (1000 * 60 * 60 * 24));
  return Math.max(0, maxDays - elapsedDays);
}
