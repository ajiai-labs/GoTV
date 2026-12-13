// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { isOfficialPlayer, officialPlayer, streamWindowUrl } from './streamWindow';

describe('the stream window (13.12.2026)', () => {
	it('shows only the official players', () => {
		expect(isOfficialPlayer('https://player.twitch.tv/?channel=egf&parent=localhost')).toBe(true);
		expect(isOfficialPlayer('https://www.youtube-nocookie.com/embed/abcdefghijk')).toBe(true);
		expect(isOfficialPlayer('http://player.twitch.tv/?channel=egf')).toBe(false);
		expect(isOfficialPlayer('https://evil.example/player.twitch.tv')).toBe(false);
		expect(isOfficialPlayer('javascript:alert(1)')).toBe(false);
	});

	it('writes the player address anew - no other page of these hosts (Codex, 13.12.2026)', () => {
		expect(
			officialPlayer('https://player.twitch.tv/?channel=egf&parent=evil.example', 'gotv')
		).toBe('https://player.twitch.tv/?channel=egf&parent=gotv');
		expect(officialPlayer('https://www.youtube-nocookie.com/embed/abcdefghijk?x=1', 'gotv')).toBe(
			'https://www.youtube-nocookie.com/embed/abcdefghijk'
		);
		expect(officialPlayer('https://player.twitch.tv/login?channel=egf', 'gotv')).toBeNull();
		expect(officialPlayer('https://player.twitch.tv:8443/?channel=egf', 'gotv')).toBeNull();
		expect(
			officialPlayer('https://www.youtube-nocookie.com/watch?v=abcdefghijk', 'gotv')
		).toBeNull();
		expect(officialPlayer('https://player.twitch.tv/?channel=<b>', 'gotv')).toBeNull();
	});

	it('names a calendar broadcast by its id, a channel by its player', () => {
		expect(
			streamWindowUrl(
				{ event: { id: 'cup' }, board: 'ogs-7', delay: 30, embedUrl: 'x', title: 'Cup' },
				'/GoTV'
			)
		).toBe('/GoTV/stream?e=cup&b=ogs-7&d=30');
		// No delay chosen in the card goes along too.
		expect(
			streamWindowUrl({ event: { id: 'cup' }, delay: 0, embedUrl: 'x', title: 'Cup' }, '')
		).toBe('/stream?e=cup&d=0');
		expect(
			streamWindowUrl({ embedUrl: 'https://player.twitch.tv/?channel=egf', title: 'EGF' }, '')
		).toBe('/stream?u=https%3A%2F%2Fplayer.twitch.tv%2F%3Fchannel%3Degf&t=EGF');
	});
});
