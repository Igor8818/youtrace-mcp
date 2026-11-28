export type PiiKind = 'CPF' | 'CARD' | 'EMAIL' | 'PHONE';

export interface MaskedField {
  kind: PiiKind;
  maskedValue: string;
}

export interface SanitizationReport {
  sanitizedText: string;
  maskedCount: number;
  fields: MaskedField[];
}

const CARD_PATTERN = /\b(?:\d[ -]*?){13,16}\b/g;
const CPF_FORMATTED_PATTERN = /\b(\d{3})\.(\d{3})\.(\d{3})-(\d{2})\b/g;
const CPF_UNFORMATTED_PATTERN = /\b(\d{3})(\d{3})(\d{3})(\d{2})\b/g;
const EMAIL_PATTERN = /\b([a-zA-Z0-9._%+-]{1,2})[a-zA-Z0-9._%+-]*@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g;
const PHONE_PATTERN = /(?:\+55\s?)?(?:\(\d{2}\)\s?|\b\d{2}\s)(?:9\d{4}|\d{4})[-\s]?\d{4}\b/g;

export function sanitizePii(rawText: string): SanitizationReport {
  const fields: MaskedField[] = [];
  let output = rawText;

  output = output.replace(CARD_PATTERN, (match) => {
    const digits = match.replace(/\D/g, '');
    if (digits.length < 13 || digits.length > 16) return match;
    const maskedValue = `**** **** **** ${digits.slice(-4)}`;
    fields.push({ kind: 'CARD', maskedValue });
    return maskedValue;
  });

  output = output.replace(CPF_FORMATTED_PATTERN, (_match, _g1: string, g2: string, g3: string) => {
    const maskedValue = `***.${g2}.${g3.slice(0, 2)}*-**`;
    fields.push({ kind: 'CPF', maskedValue });
    return maskedValue;
  });

  output = output.replace(CPF_UNFORMATTED_PATTERN, (_match, _g1: string, g2: string, g3: string) => {
    const maskedValue = `***.${g2}.${g3.slice(0, 2)}*-**`;
    fields.push({ kind: 'CPF', maskedValue });
    return maskedValue;
  });

  output = output.replace(EMAIL_PATTERN, (_match, prefix: string, domain: string) => {
    const maskedValue = `${prefix}***@${domain}`;
    fields.push({ kind: 'EMAIL', maskedValue });
    return maskedValue;
  });

  output = output.replace(PHONE_PATTERN, (match) => {
    const digits = match.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 13) return match;
    const localDigits = digits.startsWith('55') && digits.length > 11 ? digits.slice(2) : digits;
    const ddd = localDigits.slice(0, 2);
    const suffix = localDigits.slice(-4);
    const maskedValue = `(${ddd}) *****-${suffix}`;
    fields.push({ kind: 'PHONE', maskedValue });
    return maskedValue;
  });

  return {
    sanitizedText: output,
    maskedCount: fields.length,
    fields,
  };
}

export function hasUnmaskedSensitivePii(text: string): boolean {
  if (/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/.test(text)) return true;
  if (/\b\d{11}\b/.test(text)) return true;

  const candidateCards = text.match(CARD_PATTERN) ?? [];
  return candidateCards.some((raw) => {
    const digits = raw.replace(/\D/g, '');
    return digits.length >= 13 && digits.length <= 16;
  });
}
