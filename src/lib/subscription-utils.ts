import {
  BillingCycle,
  PlatformPaymentAccounts,
  TenantPaymentMethod,
  TenantPaymentRecord,
  TenantPaymentStatus,
} from './types';

export const MAX_PAYMENT_PROOF_BYTES = Math.round(1.5 * 1024 * 1024); // 1.5 MB

const ALLOWED_PROOF_DATA_URL_PREFIXES = [
  'data:image/png;base64,',
  'data:image/jpeg;base64,',
  'data:image/jpg;base64,',
  'data:image/webp;base64,',
  'data:application/pdf;base64,',
];

export const DEFAULT_PLATFORM_PAYMENT_ACCOUNTS: PlatformPaymentAccounts = {
  bank: {
    bankName: 'Meezan Bank Limited',
    accountTitle: 'Identity Technologies (Pvt.) Ltd.',
    accountNumber: '0109-0104827391',
    iban: 'PK36MEZN0001090104827391',
    branch: 'Clifton Block 4 Branch, Karachi',
    isEnabled: true,
  },
  jazzCash: {
    accountTitle: 'Identity Platform Billing',
    mobileNumber: '0301-8249102',
    instructions: 'Send PKR subscription fee via JazzCash App or *786# and share the 12-digit TID.',
    isEnabled: true,
  },
  easyPaisa: {
    accountTitle: 'Identity Platform Billing',
    mobileNumber: '0345-8249102',
    instructions: 'Send PKR subscription fee via EasyPaisa App and enter the Transaction ID (TID).',
    isEnabled: true,
  },
};

export interface PlatformPaymentValidationResult {
  ok: boolean;
  errors: Partial<Record<'bank' | 'jazzCash' | 'easyPaisa' | 'general', string>>;
  fieldErrors: Record<string, string>;
  normalized: PlatformPaymentAccounts;
}

export function hydratePlatformPaymentAccounts(raw: unknown): PlatformPaymentAccounts {
  const source =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Partial<{
          bank: Partial<PlatformPaymentAccounts['bank']>;
          jazzCash: Partial<PlatformPaymentAccounts['jazzCash']>;
          easyPaisa: Partial<PlatformPaymentAccounts['easyPaisa']>;
        }>)
      : {};

  const bankRaw = source.bank && typeof source.bank === 'object' ? source.bank : {};
  const jazzRaw =
    source.jazzCash && typeof source.jazzCash === 'object' ? source.jazzCash : {};
  const easyRaw =
    source.easyPaisa && typeof source.easyPaisa === 'object' ? source.easyPaisa : {};

  const def = DEFAULT_PLATFORM_PAYMENT_ACCOUNTS;

  return {
    bank: {
      bankName:
        typeof bankRaw.bankName === 'string' ? bankRaw.bankName : def.bank.bankName,
      accountTitle:
        typeof bankRaw.accountTitle === 'string'
          ? bankRaw.accountTitle
          : def.bank.accountTitle,
      accountNumber:
        typeof bankRaw.accountNumber === 'string'
          ? bankRaw.accountNumber
          : def.bank.accountNumber,
      iban: typeof bankRaw.iban === 'string' ? bankRaw.iban : def.bank.iban,
      branch: typeof bankRaw.branch === 'string' ? bankRaw.branch : def.bank.branch,
      isEnabled:
        typeof bankRaw.isEnabled === 'boolean' ? bankRaw.isEnabled : def.bank.isEnabled,
    },
    jazzCash: {
      accountTitle:
        typeof jazzRaw.accountTitle === 'string'
          ? jazzRaw.accountTitle
          : def.jazzCash.accountTitle,
      mobileNumber:
        typeof jazzRaw.mobileNumber === 'string'
          ? jazzRaw.mobileNumber
          : def.jazzCash.mobileNumber,
      instructions:
        typeof jazzRaw.instructions === 'string'
          ? jazzRaw.instructions
          : def.jazzCash.instructions,
      isEnabled:
        typeof jazzRaw.isEnabled === 'boolean'
          ? jazzRaw.isEnabled
          : def.jazzCash.isEnabled,
    },
    easyPaisa: {
      accountTitle:
        typeof easyRaw.accountTitle === 'string'
          ? easyRaw.accountTitle
          : def.easyPaisa.accountTitle,
      mobileNumber:
        typeof easyRaw.mobileNumber === 'string'
          ? easyRaw.mobileNumber
          : def.easyPaisa.mobileNumber,
      instructions:
        typeof easyRaw.instructions === 'string'
          ? easyRaw.instructions
          : def.easyPaisa.instructions,
      isEnabled:
        typeof easyRaw.isEnabled === 'boolean'
          ? easyRaw.isEnabled
          : def.easyPaisa.isEnabled,
    },
  };
}

export function validatePlatformPaymentAccounts(
  accounts: PlatformPaymentAccounts
): PlatformPaymentValidationResult {
  const normalized: PlatformPaymentAccounts = {
    bank: {
      bankName: (accounts.bank?.bankName ?? '').trim(),
      accountTitle: (accounts.bank?.accountTitle ?? '').trim(),
      accountNumber: (accounts.bank?.accountNumber ?? '').trim(),
      iban: (accounts.bank?.iban ?? '').trim().replace(/\s+/g, '').toUpperCase(),
      branch: (accounts.bank?.branch ?? '').trim(),
      isEnabled: Boolean(accounts.bank?.isEnabled),
    },
    jazzCash: {
      accountTitle: (accounts.jazzCash?.accountTitle ?? '').trim(),
      mobileNumber: (accounts.jazzCash?.mobileNumber ?? '').trim(),
      instructions: (accounts.jazzCash?.instructions ?? '').trim(),
      isEnabled: Boolean(accounts.jazzCash?.isEnabled),
    },
    easyPaisa: {
      accountTitle: (accounts.easyPaisa?.accountTitle ?? '').trim(),
      mobileNumber: (accounts.easyPaisa?.mobileNumber ?? '').trim(),
      instructions: (accounts.easyPaisa?.instructions ?? '').trim(),
      isEnabled: Boolean(accounts.easyPaisa?.isEnabled),
    },
  };

  const errors: PlatformPaymentValidationResult['errors'] = {};
  const fieldErrors: Record<string, string> = {};

  if (
    !normalized.bank.isEnabled &&
    !normalized.jazzCash.isEnabled &&
    !normalized.easyPaisa.isEnabled
  ) {
    errors.general =
      'Enable at least one receiving payment method (Bank Transfer, JazzCash, or EasyPaisa).';
  }

  if (normalized.bank.isEnabled) {
    if (!normalized.bank.bankName) {
      fieldErrors['bank.bankName'] = 'Bank name is required.';
    }
    if (!normalized.bank.accountTitle) {
      fieldErrors['bank.accountTitle'] = 'Account title is required.';
    }
    if (!normalized.bank.accountNumber) {
      fieldErrors['bank.accountNumber'] = 'Account number is required.';
    }
    if (!normalized.bank.iban) {
      fieldErrors['bank.iban'] = 'IBAN is required.';
    } else if (normalized.bank.iban.length < 15) {
      fieldErrors['bank.iban'] = 'Enter a valid IBAN (at least 15 characters).';
    }
    if (!normalized.bank.branch) {
      fieldErrors['bank.branch'] = 'Branch name / city is required.';
    }
    if (
      fieldErrors['bank.bankName'] ||
      fieldErrors['bank.accountTitle'] ||
      fieldErrors['bank.accountNumber'] ||
      fieldErrors['bank.iban'] ||
      fieldErrors['bank.branch']
    ) {
      errors.bank = 'Complete all required Bank Transfer / IBAN fields before saving.';
    }
  }

  if (normalized.jazzCash.isEnabled) {
    if (!normalized.jazzCash.accountTitle) {
      fieldErrors['jazzCash.accountTitle'] = 'JazzCash account title is required.';
    }
    if (!normalized.jazzCash.mobileNumber) {
      fieldErrors['jazzCash.mobileNumber'] = 'JazzCash mobile number is required.';
    } else if (normalized.jazzCash.mobileNumber.replace(/\D/g, '').length < 10) {
      fieldErrors['jazzCash.mobileNumber'] = 'Enter a valid mobile number (10+ digits).';
    }
    if (fieldErrors['jazzCash.accountTitle'] || fieldErrors['jazzCash.mobileNumber']) {
      errors.jazzCash = 'Complete all required JazzCash fields before saving.';
    }
  }

  if (normalized.easyPaisa.isEnabled) {
    if (!normalized.easyPaisa.accountTitle) {
      fieldErrors['easyPaisa.accountTitle'] = 'EasyPaisa account title is required.';
    }
    if (!normalized.easyPaisa.mobileNumber) {
      fieldErrors['easyPaisa.mobileNumber'] = 'EasyPaisa mobile number is required.';
    } else if (normalized.easyPaisa.mobileNumber.replace(/\D/g, '').length < 10) {
      fieldErrors['easyPaisa.mobileNumber'] = 'Enter a valid mobile number (10+ digits).';
    }
    if (fieldErrors['easyPaisa.accountTitle'] || fieldErrors['easyPaisa.mobileNumber']) {
      errors.easyPaisa = 'Complete all required EasyPaisa fields before saving.';
    }
  }

  return {
    ok: Object.keys(errors).length === 0 && Object.keys(fieldErrors).length === 0,
    errors,
    fieldErrors,
    normalized,
  };
}

export function generateSubscriptionRef(
  existingPayments: Pick<TenantPaymentRecord, 'referenceCode' | 'referenceNo'>[] = [],
  dateInput?: string | Date
): string {
  const parsedDate =
    dateInput instanceof Date
      ? dateInput
      : typeof dateInput === 'string' && dateInput.trim()
      ? new Date(dateInput)
      : new Date();
  const year = Number.isNaN(parsedDate.getTime())
    ? new Date().getFullYear()
    : parsedDate.getFullYear();

  const prefix = `SUB-${year}-`;
  let maxSeq = 0;

  for (const pay of existingPayments) {
    for (const candidate of [pay.referenceCode, pay.referenceNo]) {
      if (typeof candidate !== 'string') continue;
      const trimmed = candidate.trim().toUpperCase();
      if (trimmed.startsWith(prefix)) {
        const suffix = Number.parseInt(trimmed.slice(prefix.length), 10);
        if (Number.isFinite(suffix) && suffix > maxSeq) {
          maxSeq = suffix;
        }
      }
    }
  }

  return `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
}

export function normalizeTenantPaymentStatus(raw: unknown): TenantPaymentStatus {
  if (raw === 'Pending' || raw === 'pending') return 'Pending';
  if (raw === 'Rejected' || raw === 'rejected') return 'Rejected';
  return 'Paid';
}

export function normalizeTenantPaymentMethod(raw: unknown): TenantPaymentMethod {
  switch (raw) {
    case 'Bank Transfer':
    case 'JazzCash':
    case 'EasyPaisa':
    case 'Card / Online':
    case 'Cash':
    case 'Cheque':
      return raw;
    default:
      return 'Bank Transfer';
  }
}

export function estimateDataUrlByteSize(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64 = dataUrl.slice(commaIdx + 1).replace(/\s+/g, '');
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

export function validatePaymentProofDataUrl(
  dataUrl: string | undefined | null
): { ok: boolean; error?: string } {
  if (!dataUrl || !dataUrl.trim()) {
    return { ok: true };
  }
  const trimmed = dataUrl.trim();
  const hasAllowedMime = ALLOWED_PROOF_DATA_URL_PREFIXES.some((prefix) =>
    trimmed.toLowerCase().startsWith(prefix)
  );
  if (!hasAllowedMime) {
    return {
      ok: false,
      error: 'Payment proof must be a PNG, JPG, WEBP image or PDF document.',
    };
  }
  const byteSize = estimateDataUrlByteSize(trimmed);
  if (byteSize > MAX_PAYMENT_PROOF_BYTES) {
    return {
      ok: false,
      error: 'Payment proof exceeds the maximum allowed size of 1.5 MB.',
    };
  }
  return { ok: true };
}

export function computeExtendedSubscriptionExpiryIso(
  currentExpiryIso: string | undefined | null,
  billingCycle: BillingCycle,
  nowMs: number = Date.now()
): string {
  const existingMs = currentExpiryIso ? new Date(currentExpiryIso).getTime() : 0;
  const baseMs = Number.isFinite(existingMs) && existingMs > nowMs ? existingMs : nowMs;
  const nextDate = new Date(baseMs);
  if (billingCycle === 'yearly') {
    nextDate.setFullYear(nextDate.getFullYear() + 1);
  } else {
    nextDate.setMonth(nextDate.getMonth() + 1);
  }
  return nextDate.toISOString();
}
