export type LinkPlatform =
  | 'whatsapp'
  | 'shopee'
  | 'tokopedia'
  | 'tiktok'
  | 'instagram'
  | 'maps'
  | 'custom';

export interface LinkItem {
  id: string;
  label: string;
  subtitle: string;
  url: string;
  platform: LinkPlatform;
  active: boolean;
  isPrimary?: boolean;
}

export interface StoreProfile {
  brandName: string;
  productTitle: string;
  tagline: string;
  whatsappDisplay: string;
  whatsappDigits: string;
  posterUrl: string;
  footerNote: string;
}

export type OrderUnit = 'Bungkus' | 'Pcs';

export interface ProductImage {
  id: string;
  url: string;
  caption: string;
  unit?: OrderUnit;
  isDefault?: boolean;
}

export type PaymentType = 'bank' | 'ewallet' | 'qris' | 'cod';

export interface PaymentMethod {
  id: string;
  type: PaymentType;
  providerName: string;
  accountNumber: string;
  accountHolder: string;
  note?: string;
  qrisImageUrl?: string;
  active: boolean;
}

export interface SharePayload {
  profile: StoreProfile;
  links: LinkItem[];
  paymentMethods?: PaymentMethod[];
}

export function sanitizePhoneDigits(input: string): string {
  const digits = input.replace(/[^\d]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return '62' + digits.slice(1);
  }
  if (digits.startsWith('8')) {
    return '62' + digits;
  }
  return digits;
}

export function normalizeClickableUrl(rawInput: string, platform: LinkPlatform = 'custom'): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';

  // Reject unsafe schemes
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
    return '';
  }

  // If WhatsApp platform or pure phone number pattern
  const looksLikePhone = /^[+\d\s()-]{8,20}$/.test(trimmed);
  if (platform === 'whatsapp' && looksLikePhone) {
    const digits = sanitizePhoneDigits(trimmed);
    return digits ? `https://wa.me/${digits}` : '';
  }
  if (looksLikePhone && (trimmed.startsWith('08') || trimmed.startsWith('+62') || trimmed.startsWith('62'))) {
    const digits = sanitizePhoneDigits(trimmed);
    return digits ? `https://wa.me/${digits}` : '';
  }

  // Instagram handle shortcut (@username)
  if (platform === 'instagram' && trimmed.startsWith('@')) {
    const handle = trimmed.slice(1).replace(/\s+/g, '');
    return handle ? `https://instagram.com/${handle}` : '';
  }

  // TikTok handle shortcut (@username)
  if (platform === 'tiktok' && trimmed.startsWith('@')) {
    return `https://www.tiktok.com/${trimmed.replace(/\s+/g, '')}`;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

export function encodeSharePayload(payload: SharePayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeSharePayload(encoded: string): SharePayload | null {
  try {
    const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
    const binary = atob(normalized + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as SharePayload;
    if (!parsed || !parsed.profile || !Array.isArray(parsed.links)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
