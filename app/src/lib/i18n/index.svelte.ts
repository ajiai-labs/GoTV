// The interface language: German (de.ts, the approved wording), English
// (en.ts) and machine translations of the English texts (fr.ts ... ko.ts, not
// proofread - a missing text shows in English). The choice lives in this
// browser (gotv.language, carried along in "Meine Daten" backups like every
// gotv.* setting): a language, or "system" (also without a choice) - then the
// browser's language decides. Switching applies at once: t() reads the
// reactive state, so every text using it updates.
import { de, type MessageKey } from './de.ts';
import { en } from './en.ts';
import { es } from './es.ts';
import { fr } from './fr.ts';
import { it } from './it.ts';
import { ja } from './ja.ts';
import { ko } from './ko.ts';
import { pl } from './pl.ts';
import { ru } from './ru.ts';
import { uk } from './uk.ts';
import { zh } from './zh.ts';
import type { Message } from './types.ts';

export type { MessageKey } from './de.ts';

export type Language = 'de' | 'en' | 'fr' | 'es' | 'it' | 'pl' | 'ru' | 'uk' | 'ja' | 'zh' | 'ko';
// What the user chose: a language, or the system's (the browser's) language.
export type LanguageChoice = Language | 'system';

// The names stay in their own language, so everyone finds theirs.
export const LANGUAGES: Array<{ id: Language; name: string }> = [
	{ id: 'de', name: 'Deutsch' },
	{ id: 'en', name: 'English' },
	{ id: 'fr', name: 'Français' },
	{ id: 'es', name: 'Español' },
	{ id: 'it', name: 'Italiano' },
	{ id: 'pl', name: 'Polski' },
	{ id: 'ru', name: 'Русский' },
	{ id: 'uk', name: 'Українська' },
	{ id: 'ja', name: '日本語' },
	{ id: 'zh', name: '中文（简体）' },
	{ id: 'ko', name: '한국어' }
];

// Machine-translated, nobody has proofread them yet (user, 01.12.2026).
export function isMachineTranslated(language: Language): boolean {
	return language !== 'de' && language !== 'en';
}

const STORAGE_KEY = 'gotv.language';

const LOCALES: Record<Language, string> = {
	de: 'de-DE',
	en: 'en-GB',
	fr: 'fr-FR',
	es: 'es-ES',
	it: 'it-IT',
	pl: 'pl-PL',
	ru: 'ru-RU',
	uk: 'uk-UA',
	ja: 'ja-JP',
	zh: 'zh-CN',
	ko: 'ko-KR'
};

const DICTIONARIES: Record<Language, Partial<Record<MessageKey, Message>>> = {
	de,
	en,
	fr,
	es,
	it,
	pl,
	ru,
	uk,
	ja,
	zh,
	ko
};

function isLanguage(value: unknown): value is Language {
	return typeof value === 'string' && value in LOCALES;
}

// "de", "de-AT", "fr-CA", "zh-TW", "ja" -> that language; anything GoTV
// does not have -> English.
export function languageFromBrowser(browserLanguage: string | null | undefined): Language {
	const code = (browserLanguage ?? '').toLowerCase().split(/[-_]/)[0];
	return isLanguage(code) ? code : 'en';
}

function systemLanguage(): Language {
	return languageFromBrowser(typeof navigator === 'undefined' ? null : navigator.language);
}

function loadChoice(): LanguageChoice {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (isLanguage(saved)) return saved;
	} catch {
		// storage disabled: the browser's language
	}
	return 'system';
}

function resolve(choice: LanguageChoice): Language {
	return choice === 'system' ? systemLanguage() : choice;
}

class LanguageState {
	choice: LanguageChoice = $state(typeof window === 'undefined' ? 'de' : loadChoice());
	current: Language = $state(typeof window === 'undefined' ? 'de' : resolve(loadChoice()));

	// The language "Systemstandard" stands for here.
	get system(): Language {
		return systemLanguage();
	}

	set(choice: LanguageChoice) {
		this.choice = choice;
		this.current = resolve(choice);
		document.documentElement.lang = this.current;
		try {
			localStorage.setItem(STORAGE_KEY, choice);
		} catch {
			// not remembered without storage
		}
	}
}

export const language = new LanguageState();

if (typeof document !== 'undefined') document.documentElement.lang = language.current;

export type Params = Record<string, string | number>;

// One Intl.PluralRules per language, made when first needed (not reactive).
const pluralRules: Partial<Record<Language, Intl.PluralRules>> = {};

function pluralForm(count: number, lang: Language): Intl.LDMLPluralRule {
	pluralRules[lang] ??= new Intl.PluralRules(LOCALES[lang]);
	return pluralRules[lang].select(count);
}

// Fills "{name}" placeholders from params; a plural text picks its form by
// params.count and the plural rule of `lang` (German and English: "one" for
// 1, else "other"; Russian also "few" and "many"); a form the text lacks
// falls back to "other".
export function formatMessage(message: Message, params?: Params, lang: Language = 'de'): string {
	const text =
		typeof message === 'string'
			? message
			: (message[pluralForm(Number(params?.count), lang)] ?? message.other);
	if (!params) return text;
	return text.replace(/\{(\w+)\}/g, (match, name: string) =>
		name in params ? String(params[name]) : match
	);
}

// The text for `key` in the current language; missing in a machine
// translation: the English one (with English plural rules).
export function t(key: MessageKey, params?: Params): string {
	const lang = language.current;
	const own = DICTIONARIES[lang][key];
	if (own !== undefined) return formatMessage(own, params, lang);
	if (en[key] !== undefined) return formatMessage(en[key], params, 'en');
	// An unknown key (only possible past the type check) shows itself.
	return formatMessage(de[key] ?? key, params, 'de');
}

// Locale for dates, times and numbers: "de-DE", "en-GB", "ja-JP" ...
export function locale(): string {
	return LOCALES[language.current];
}
