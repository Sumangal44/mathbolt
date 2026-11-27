import type { LanguageCode } from '../../features/types.js';
import { en, type MessageKey } from './en.js';
import { hi } from './hi.js';
import { bn } from './bn.js';

export type { MessageKey };

const DICTIONARIES: Record<LanguageCode, Partial<Record<MessageKey, string>>> = {
  en,
  hi,
  bn,
};

export const LANGUAGES: readonly LanguageCode[] = ['en', 'hi', 'bn'];

export const LANGUAGE_LABEL_KEY: Record<LanguageCode, MessageKey> = {
  en: 'settings.language.en',
  hi: 'settings.language.hi',
  bn: 'settings.language.bn',
};

/**
 * Resolves a message key with `{param}` interpolation.
 * Missing translations fall back to English, then to the key itself, so a
 * partial locale can never surface a raw identifier to the user.
 */
export function translate(
  language: LanguageCode,
  key: MessageKey,
  params?: Record<string, string | number>,
): string {
  const template =
    DICTIONARIES[language][key] ?? en[key] ?? (key as unknown as string);
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
  );
}

export function createTranslator(language: LanguageCode) {
  return (key: MessageKey, params?: Record<string, string | number>) =>
    translate(language, key, params);
}
