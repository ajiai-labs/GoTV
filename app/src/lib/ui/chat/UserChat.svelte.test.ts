// A private chat with a name KGS does not know says so (05.12.2026).
import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import UserChat from './UserChat.svelte';

describe('UserChat', () => {
	it('says when KGS has no player of that name', async () => {
		await render(UserChat, {
			user: { name: 'Tippfehler', rank: '' },
			conversation: { id: -5, user: 'Tippfehler', messages: [], status: 'userNotFound' },
			currentUser: { name: 'andy1975', rank: '1d' },
			usersByName: {},
			onUserDetail: vi.fn(),
			onSendChat: vi.fn()
		});
		await expect
			.element(page.getByRole('alert'))
			.toHaveTextContent('KGS kennt keinen Spieler „Tippfehler“ – prüfe die Schreibweise.');
	});
});
