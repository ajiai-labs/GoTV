import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { summaries, roomsById, ENGLISH_ROOM } from '#lib/model/__fixtures__/challenge.ts';
import UserGameSummary from './UserGameSummary.svelte';

function props() {
	return {
		activeConversationId: null,
		game: summaries[0],
		onCloseUserDetail: vi.fn(),
		onJoinGame: vi.fn(),
		onLoadGame: vi.fn(),
		onLeaveGame: vi.fn(),
		reviewGameId: null,
		rooms: [roomsById[ENGLISH_ROOM]],
		onOpenReplay: vi.fn()
	};
}

describe('UserGameSummary', () => {
	it('loads a finished game privately and opens it on Nachspielen', async () => {
		const p = props();
		const screen = await render(UserGameSummary, p);
		await page.getByRole('button', { name: 'Mit KataGo analysieren' }).click();
		expect(p.onLoadGame).toHaveBeenCalledWith(
			summaries[0].timestamp,
			ENGLISH_ROOM,
			true,
			summaries[0].score
		);
		// KGS reports the new review: it goes to Nachspielen, not to Beobachten.
		await screen.rerender({ reviewGameId: 920 });
		await vi.waitFor(() => expect(p.onOpenReplay).toHaveBeenCalledWith(920));
		expect(p.onCloseUserDetail).toHaveBeenCalled();
		expect(p.onJoinGame).not.toHaveBeenCalled();
	});

	it('still loads a game as a KGS review', async () => {
		const p = props();
		const screen = await render(UserGameSummary, p);
		await page.getByRole('button', { name: 'Auf KGS besprechen' }).click();
		expect(p.onLoadGame).toHaveBeenCalledWith(
			summaries[0].timestamp,
			ENGLISH_ROOM,
			true,
			summaries[0].score
		);
		await screen.rerender({ reviewGameId: 921 });
		await vi.waitFor(() => expect(p.onJoinGame).toHaveBeenCalledWith(921));
		expect(p.onOpenReplay).not.toHaveBeenCalled();
	});

	it('offers the SGF from the KGS archive, also without a room', async () => {
		const p = props();
		const game = {
			...summaries[0],
			timestamp: '2026-11-25T19:25:00.000Z',
			score: 24.5,
			private: false
		};
		await render(UserGameSummary, { ...p, game, rooms: [] });
		const link = page.getByRole('link', { name: 'SGF herunterladen' });
		await expect.element(link).toBeVisible();
		expect(link.element().getAttribute('href')).toMatch(
			/^https:\/\/files\.gokgs\.com\/games\/2026\/11\/25\/.+\.sgf$/
		);
	});

	it('has no SGF link for a private game', async () => {
		const p = props();
		await render(UserGameSummary, { ...p, game: { ...summaries[0], score: 24.5, private: true } });
		await expect
			.element(page.getByRole('link', { name: 'SGF herunterladen' }))
			.not.toBeInTheDocument();
	});

	it('saves our comment on the game', async () => {
		const p = props();
		const onTag = vi.fn();
		const screen = await render(UserGameSummary, { ...p, tag: 'alt', onTag });
		const field = page.getByLabelText(/Dein Kommentar/);
		await expect.element(field).toHaveValue('alt');
		await field.fill('Fehler im Yose');
		await page.getByRole('button', { name: 'Speichern' }).click();
		expect(onTag).toHaveBeenCalledWith(summaries[0], 'Fehler im Yose');
		await screen.rerender({ tagStatus: 'saving' });
		await expect.element(page.getByText('Wird gespeichert …')).toBeVisible();
		await screen.rerender({ tagStatus: 'saved' });
		await expect.element(page.getByText('Kommentar gespeichert.')).toBeVisible();
	});

	it('says when the comment failed and lets you try again', async () => {
		const p = props();
		const onTag = vi.fn();
		const screen = await render(UserGameSummary, { ...p, onTag });
		await page.getByLabelText(/Dein Kommentar/).fill('Yose');
		await page.getByRole('button', { name: 'Speichern' }).click();
		await screen.rerender({ tagStatus: 'failed' });
		await expect.element(page.getByText(/Kommentar nicht gespeichert/)).toBeVisible();
		await page.getByRole('button', { name: 'Speichern' }).click();
		expect(onTag).toHaveBeenCalledTimes(2);
	});

	it('offers no KataGo for an unfinished game - it can still be resumed (06.12.2026)', async () => {
		const p = props();
		await render(UserGameSummary, { ...p, game: { ...summaries[0], score: 'UNFINISHED' } });
		await expect.element(page.getByText(/Nicht beendet – die Partie kann auf KGS/)).toBeVisible();
		expect(page.getByRole('button', { name: 'Mit KataGo analysieren' }).query()).toBeNull();
	});

	it('says why KGS refused to load the game (CANT_PLAY_TWICE)', async () => {
		const p = props();
		const screen = await render(UserGameSummary, p);
		await page.getByRole('button', { name: 'Auf KGS besprechen' }).click();
		await screen.rerender({ loadFailed: true, loadFailedReason: 'cantPlayTwice' });
		await expect.element(page.getByText(/Eine deiner Partien ist auf KGS offen/)).toBeVisible();
	});

	it('resumes an own unfinished game from the profile archive, without KataGo', async () => {
		const p = props();
		const game = { ...summaries[0], score: 'UNFINISHED' as const };
		const me = game.players.white?.name ?? '';
		await render(UserGameSummary, { ...p, game, me });
		await expect.element(page.getByRole('button', { name: 'Auf KGS fortsetzen' })).toBeVisible();
		expect(page.getByRole('button', { name: 'Mit KataGo analysieren' }).query()).toBeNull();
	});

	it('hands the opened review to the archive result, with the players', async () => {
		const p = { ...props(), onArchiveReviewOpened: vi.fn() };
		const screen = await render(UserGameSummary, p);
		await page.getByRole('button', { name: 'Auf KGS besprechen' }).click();
		await screen.rerender({ reviewGameId: 930 });
		await vi.waitFor(() =>
			expect(p.onArchiveReviewOpened).toHaveBeenCalledWith(930, summaries[0].timestamp, {
				white: summaries[0].players.white?.name,
				black: summaries[0].players.black?.name
			})
		);
	});
});
