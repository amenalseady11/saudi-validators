export type ErrorCode = 'EMPTY' | 'NOT_SAUDI' | 'FORMAT' | 'LENGTH' | 'CHECKSUM' | 'PREFIX' | 'UNKNOWN';
export interface Invalid { valid: false; error: ErrorCode; length?: number }
export interface Bank { en: string; ar: string; legacy?: boolean }

export function validateIban(value: string): Invalid | { valid: true; iban: string; formatted: string; bankCode: string; bank: Bank | null; account: string };
export function validateNationalId(value: string): Invalid | { valid: true; id: string; type: 'citizen' | 'resident' };
export function validateVatNumber(value: string): Invalid | { valid: true; vat: string };
export function validateMobile(value: string): Invalid | { valid: true; e164: string; local: string };
export function detect(value: string): ({ kind: 'iban' | 'nationalId' | 'vat' | 'mobile' | 'unknown' }) & ReturnType<typeof validateIban | typeof validateNationalId | typeof validateVatNumber | typeof validateMobile>;
export function buildIban(bankCode: string, account: string): string;
export const BANKS: Record<string, Bank>;
export const MESSAGES: { ar: Record<ErrorCode, string>; en: Record<ErrorCode, string> };
