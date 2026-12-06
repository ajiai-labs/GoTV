import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { summaries, roomsById, ENGLISH_ROOM } from '#lib/model/__fixtures__/challenge.ts';

// The desktop apps: KGS through the local server, which also fetches KGS's
// public SGF archive (/kgs-sgf/).
vi.mock('#lib/config.ts', async (original) => ({
	...(await original<typeof import('#lib/config.ts')>()),
	isDesktop: () => true
}));
import UserGameSummary from './UserGameSummary.svelte';

describe('UserGameSummary in the desktop apps', () => {
	it('analyses a public finished game straight from the SGF archive, without KGS (06.12.2026)', async () => {
		const p = {
			activeConversationId: null,
			game: {
				...summaries[0],
				timestamp: '2026-11-25T19:25:00.000Z',
				score: 'W+RESIGN' as const,
				private: false
			},
			onCloseUserDetail: vi.fn(),
			onJoinGame: vi.fn(),
			onLoadGame: vi.fn(),
			onLeaveGame: vi.fn(),
			reviewGameId: null,
			rooms: [roomsById[ENGLISH_ROOM]],
			onOpenReplay: vi.fn(),
			onAnalyze: vi.fn()
		};
		await render(UserGameSummary, p);
		await page.getByRole('button', { name: 'Mit KataGo analysieren' }).click();
		expect(p.onAnalyze).toHaveBeenCalledWith(
			expect.stringMatching(/^\/kgs-sgf\/games\/2026\/11\/25\//)
		);
		expect(p.onCloseUserDetail).toHaveBeenCalled();
		expect(p.onLoadGame).not.toHaveBeenCalled();
	});
});
