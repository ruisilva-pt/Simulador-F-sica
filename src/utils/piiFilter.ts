/**
 * Filtro local (no navegador) de dados pessoais antes de enviar mensagens ao modelo de IA.
 * Substitui dados pessoais detetados por "[dado removido]" e nunca envia código de aluno ou dados pessoais.
 */

export const PII_REDACTED_TOKEN = '[dado removido]';

export const PII_REMOVED_NOTICE =
  'Tirei dados pessoais da tua mensagem. Usa só o teu código.';

export interface PiiFilterResult {
  redactedText: string;
  hadPii: boolean;
}

const NON_NAME_AFTER_SOU = new Set([
  'aluno',
  'aluna',
  'estudante',
  'codigo',
  'código',
  'numero',
  'número',
  'mesmo',
  'mesma',
  'unico',
  'único',
  'unica',
  'única',
  'primeiro',
  'primeira',
  'segundo',
  'segunda',
  'terceiro',
  'terceira',
  'novo',
  'nova',
  'rapaz',
  'rapariga',
  'colega',
  'que',
  'quem',
  'de',
  'da',
  'do',
  'n',
  'no',
  'na',
  'um',
  'uma',
]);

const STOP_WORDS_IN_NAME = new Set([
  'e',
  'ou',
  'mas',
  'com',
  'sem',
  'para',
  'por',
  'que',
  'tenho',
  'estou',
  'preciso',
  'quero',
  'gostava',
  'nao',
  'não',
  'o',
  'a',
  'os',
  'as',
  'meu',
  'minha',
  'telemovel',
  'telemóvel',
  'telefone',
  'email',
  'e-mail',
  'nif',
  'iban',
  'moro',
]);

// E-mails
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

// IBAN (ex.: PT50 0000 0000 0000 0000 0000 0 ou outros IBAN europeus)
const IBAN_REGEX =
  /\b(?:PT\s?50(?:\s?\d){21}|[A-Z]{2}\d{2}(?:[\s-]?\d{4}){3,6}(?:[\s-]?\d{1,4})?)\b/g;

// Telefones e telemóveis (indicativo internacional ou números portugueses 9 dígitos começando por 2, 30, 91, 92, 93, 96, 800, 808)
const INTL_PHONE_REGEX =
  /(^|[^\w])((?:\+|00)\d{1,3}[\s.-]?\d{2,4}(?:[\s.-]?\d{2,4}){1,4})(?=$|[^\w]|[.,](?!\d))/g;

const PT_PHONE_REGEX =
  /(^|[^\d.,])((?:9[1236]\d|2\d{2}|30\d|80[08])(?:[\s.-]?\d{3}){2}|(?:9[1236]|2\d)[\s.-]\d{3}[\s.-]\d{4})(?=$|[^\d.,]|[.,](?!\d))/g;

// NIF português (9 dígitos, opcionalmente precedido por "NIF")
const LABELED_NIF_REGEX =
  /\bNIF\s*(?:n\.?\s*º|num(?:ero|\.?)|[:=])?\s*(?:\d[\s.-]?){9}\b/gi;

const STANDALONE_NIF_REGEX =
  /(^|[^\d.,])([1-356789]\d{8})(?=$|[^\d.,]|[.,](?!\d))/g;

// Códigos postais portugueses (XXXX-XXX) e menção explícita a código postal
const LABELED_POSTAL_REGEX =
  /\b(?:c[oó]digo\s+postal|c\.?\s*p\.?)\s*[:\-]?\s*\d{4}[\s-]?\d{3}\b/gi;

const PT_POSTAL_REGEX = /(^|[^\d.,-])([1-9]\d{3}-\d{3})(?=$|[^\d.,-]|[.,](?!\d))/g;

// Moradas (artérias comuns em português + declarações de residência)
const LABELED_ADDRESS_REGEX =
  /(\b(?:morada|endere[çc]o|resido\s+(?:em|na|no)|moro\s+(?:em|na|no)|vivo\s+(?:em|na|no))\s*[:\-]?\s*)([^.!?\n;]{3,90})/gi;

const STREET_ADDRESS_REGEX =
  /\b(?:Rua|Avenida|Av\.?|Travessa|Tv\.?|Pra[çc]a|P[çc]\.?|Largo|Lg\.?|Estrada|Alameda|Cal[çc]ada|Beco|Loteamento|Urbaniza[çc][aã]o|Urb\.?|Rotunda|R\.)\s+(?:d[aoe]s?\s+)?[A-Za-zÀ-ÿ0-9ªº°-]+(?:\s+[A-Za-zÀ-ÿ0-9ªº°-]+){0,5}(?:\s*,?\s*(?:(?:n\.?\s*º|nº|lote|lt\.?|andar|esq\.?|dto\.?|r\/c)\s*)?\d+[A-Za-z0-9ºª\/-]*)*(?:\s*,?\s*(?:esq\.?|dto\.?|r\/c))?/gi;

// Nomes próprios introduzidos por expressões de apresentação
const INTRODUCED_NAME_REGEX =
  /(\b(?:chamo-me|chamo\s+me|o\s+meu\s+nome\s+[eé]|meu\s+nome\s+[eé]|eu\s+sou\s+[oa]|sou\s+[oa])\s+)([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'-]*(?:\s+(?:d[aoe]s?\s+)?[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'-]*){0,3})/gi;

const LABELED_NAME_REGEX =
  /(\b(?:nome\s*[:=]|assinado\s*[:\-]?)\s*)([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'-]*(?:\s+(?:d[aoe]s?\s+)?[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'-]*){0,3})/gi;

function splitTrailingStopWords(candidate: string): { namePart: string; trailing: string } {
  const tokens = candidate.trim().split(/\s+/);
  const kept: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const cleanWord = tokens[i].replace(/^[,.;:!?]+|[,.;:!?]+$/g, '').toLowerCase();
    if (i > 0 && STOP_WORDS_IN_NAME.has(cleanWord)) {
      return {
        namePart: kept.join(' '),
        trailing: ` ${tokens.slice(i).join(' ')}`,
      };
    }
    kept.push(tokens[i]);
  }
  return { namePart: kept.join(' '), trailing: '' };
}

export function redactPersonalData(input: string): PiiFilterResult {
  if (!input) {
    return { redactedText: '', hadPii: false };
  }

  let text = input;
  let hadPii = false;

  const markRedacted = () => {
    hadPii = true;
    return PII_REDACTED_TOKEN;
  };

  text = text.replace(EMAIL_REGEX, () => markRedacted());
  text = text.replace(IBAN_REGEX, () => markRedacted());
  text = text.replace(LABELED_NIF_REGEX, () => markRedacted());
  text = text.replace(LABELED_POSTAL_REGEX, () => markRedacted());

  text = text.replace(INTL_PHONE_REGEX, (_match, prefix: string) => {
    hadPii = true;
    return `${prefix}${PII_REDACTED_TOKEN}`;
  });

  text = text.replace(PT_POSTAL_REGEX, (_match, prefix: string) => {
    hadPii = true;
    return `${prefix}${PII_REDACTED_TOKEN}`;
  });

  text = text.replace(PT_PHONE_REGEX, (_match, prefix: string) => {
    hadPii = true;
    return `${prefix}${PII_REDACTED_TOKEN}`;
  });

  text = text.replace(STANDALONE_NIF_REGEX, (_match, prefix: string) => {
    hadPii = true;
    return `${prefix}${PII_REDACTED_TOKEN}`;
  });

  text = text.replace(LABELED_ADDRESS_REGEX, (_match, prefix: string, value: string) => {
    if (value.trim() === PII_REDACTED_TOKEN) return `${prefix}${value}`;
    hadPii = true;
    return `${prefix}${PII_REDACTED_TOKEN}`;
  });

  text = text.replace(STREET_ADDRESS_REGEX, (match) => {
    if (match.includes(PII_REDACTED_TOKEN)) return match;
    hadPii = true;
    return PII_REDACTED_TOKEN;
  });

  text = text.replace(INTRODUCED_NAME_REGEX, (fullMatch, prefix: string, candidate: string) => {
    const trimmed = candidate.trim();
    if (!trimmed || trimmed.startsWith('[')) {
      return fullMatch;
    }
    const { namePart, trailing } = splitTrailingStopWords(trimmed);
    if (!namePart) return fullMatch;

    const firstWord = namePart.split(/\s+/)[0].toLowerCase();
    const isSouPhrase = /\bsou\s+[oa]\s+$/i.test(prefix);
    if (isSouPhrase && (NON_NAME_AFTER_SOU.has(firstWord) || /^\d/.test(firstWord))) {
      return fullMatch;
    }
    if (/^(?:1[012]|7|8|9)[ºª°]/.test(namePart)) {
      return fullMatch;
    }
    hadPii = true;
    return `${prefix}${PII_REDACTED_TOKEN}${trailing}`;
  });

  text = text.replace(LABELED_NAME_REGEX, (fullMatch, prefix: string, candidate: string) => {
    const trimmed = candidate.trim();
    if (!trimmed || trimmed.startsWith('[')) {
      return fullMatch;
    }
    const { namePart, trailing } = splitTrailingStopWords(trimmed);
    if (!namePart) return fullMatch;
    hadPii = true;
    return `${prefix}${PII_REDACTED_TOKEN}${trailing}`;
  });

  return {
    redactedText: text,
    hadPii,
  };
}
