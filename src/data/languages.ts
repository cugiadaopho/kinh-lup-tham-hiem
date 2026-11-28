export type LangCode = 'vi' | 'en' | 'zh' | 'ja' | 'ko' | 'fr' | 'es' | 'de';

export const MAX_SELECTED_LANGUAGES = 3;
export const DEFAULT_SELECTED_LANGUAGES: LangCode[] = ['vi', 'en'];

export interface LanguageMeta {
  code: LangCode;
  /** Short badge printed on storybook pills (e.g. VN, EN, ZH) */
  shortLabel: string;
  /** Native display name shown in Parent Settings */
  nativeName: string;
  /** Vietnamese helper name shown in Parent Settings */
  viLabel: string;
  flag: string;
  bcp47: string;
  badgeColor: number;
  activeFill: number;
  activeBorder: number;
  speakerColor: number;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: 'vi',
    shortLabel: 'VN',
    nativeName: 'Tiếng Việt',
    viLabel: 'Tiếng Việt',
    flag: '🇻🇳',
    bcp47: 'vi-VN',
    badgeColor: 0xc94933,
    activeFill: 0xfff3c2,
    activeBorder: 0xe59b25,
    speakerColor: 0x995d22,
  },
  {
    code: 'en',
    shortLabel: 'EN',
    nativeName: 'English',
    viLabel: 'Tiếng Anh',
    flag: '🇺🇸',
    bcp47: 'en-US',
    badgeColor: 0x2f7d86,
    activeFill: 0xdff8f5,
    activeBorder: 0x35969e,
    speakerColor: 0x2a6e76,
  },
  {
    code: 'zh',
    shortLabel: 'ZH',
    nativeName: '中文',
    viLabel: 'Tiếng Trung phổ thông',
    flag: '🇨🇳',
    bcp47: 'zh-CN',
    badgeColor: 0xc43e3e,
    activeFill: 0xffe8e5,
    activeBorder: 0xd9564c,
    speakerColor: 0x9e3535,
  },
  {
    code: 'ja',
    shortLabel: 'JA',
    nativeName: '日本語',
    viLabel: 'Tiếng Nhật',
    flag: '🇯🇵',
    bcp47: 'ja-JP',
    badgeColor: 0xc9527a,
    activeFill: 0xffe8f0,
    activeBorder: 0xd9648d,
    speakerColor: 0x99385b,
  },
  {
    code: 'ko',
    shortLabel: 'KO',
    nativeName: '한국어',
    viLabel: 'Tiếng Hàn',
    flag: '🇰🇷',
    bcp47: 'ko-KR',
    badgeColor: 0x3b67a8,
    activeFill: 0xe3efff,
    activeBorder: 0x4879c2,
    speakerColor: 0x2d528a,
  },
  {
    code: 'fr',
    shortLabel: 'FR',
    nativeName: 'Français',
    viLabel: 'Tiếng Pháp',
    flag: '🇫🇷',
    bcp47: 'fr-FR',
    badgeColor: 0x525ea8,
    activeFill: 0xe8eaff,
    activeBorder: 0x626fc4,
    speakerColor: 0x3c478a,
  },
  {
    code: 'es',
    shortLabel: 'ES',
    nativeName: 'Español',
    viLabel: 'Tiếng Tây Ban Nha',
    flag: '🇪🇸',
    bcp47: 'es-ES',
    badgeColor: 0xd97228,
    activeFill: 0xfff0db,
    activeBorder: 0xe68437,
    speakerColor: 0xa65217,
  },
  {
    code: 'de',
    shortLabel: 'DE',
    nativeName: 'Deutsch',
    viLabel: 'Tiếng Đức',
    flag: '🇩🇪',
    bcp47: 'de-DE',
    badgeColor: 0x3e7d4b,
    activeFill: 0xe3f7e7,
    activeBorder: 0x4c965c,
    speakerColor: 0x2c6137,
  },
];

const LANG_BY_CODE = new Map<LangCode, LanguageMeta>(SUPPORTED_LANGUAGES.map((l) => [l.code, l]));

export function isValidLangCode(code: unknown): code is LangCode {
  return typeof code === 'string' && LANG_BY_CODE.has(code as LangCode);
}

export function getLanguageMeta(code: LangCode): LanguageMeta {
  return LANG_BY_CODE.get(code) ?? SUPPORTED_LANGUAGES[0];
}

/**
 * Normalizes a user's language selection:
 * - Deduplicates & filters to supported language codes
 * - Guarantees between 1 and MAX_SELECTED_LANGUAGES (3) active languages
 */
export function normalizeSelectedLanguages(input: unknown): LangCode[] {
  if (!Array.isArray(input)) return [...DEFAULT_SELECTED_LANGUAGES];
  const unique: LangCode[] = [];
  for (const item of input) {
    if (isValidLangCode(item) && !unique.includes(item)) {
      unique.push(item);
      if (unique.length >= MAX_SELECTED_LANGUAGES) break;
    }
  }
  return unique.length > 0 ? unique : [...DEFAULT_SELECTED_LANGUAGES];
}
