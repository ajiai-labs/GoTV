// The shape of the interface texts (de.ts, en.ts).

// "1 Partie" / "2 Partien": t(key, { count }) picks the form by the
// language's plural rule (Intl.PluralRules): German and English know "one"
// and "other"; Polish, Russian and Ukrainian add "few" and "many". A form a
// text does not have falls back to "other".
export type Plural = {
	one: string;
	other: string;
	zero?: string;
	two?: string;
	few?: string;
	many?: string;
};

export type Message = string | Plural;

// A German section (de/*.ts) declares its texts with
// `satisfies Record<string, Message>`; its English counterpart (en/*.ts) is a
// Translation of it: exactly the same keys. A missing key is a type error
// ("Property 'x' is missing"), an extra key too (excess property check on
// the object literal), so `npm run check` fails until both match.
export type Translation<T> = { [K in keyof T]: Message };

// A machine translation (fr.ts, ja.ts, ...): the keys of the German section,
// each optional - a missing text shows in English. An unknown key is still a
// type error (excess property check on the object literal).
export type PartialTranslation<T> = { [K in keyof T]?: Message };
