import { language } from '#lib/i18n/index.svelte.ts';
import { kgsMessage } from './kgsText';

describe('kgsMessage', () => {
	it('translates the messages of the session logic and keeps KGS texts', () => {
		expect(kgsMessage('Login failed - bad password')).toBe(
			'Anmeldung fehlgeschlagen: Das Passwort stimmt nicht.'
		);
		expect(kgsMessage('Text von KGS')).toBe('Text von KGS');
		expect(kgsMessage(null)).toBeNull();
	});

	it('says an internal error of KGS in words, not in Java (28.12.2026)', () => {
		const text = kgsMessage(
			'Internal error (check webapp logs for stack trace): java.lang.RuntimeException: Unknown channel 726'
		);
		expect(text).toContain('interner Fehler bei KGS');
		expect(text).not.toMatch(/java|channel/i);
	});

	it('shows the original English text in English', () => {
		language.current = 'en';
		expect(kgsMessage('Login failed - bad password')).toBe('Login failed - bad password');
	});
});
