// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { isOfficialPlayer, streamWindowUrl } from './streamWindow';

describe('the stream window (13.12.2026)', () => {
	it('shows only the official players', () => {
		expect(isOfficialPlayer('https://player.twitch.tv/?channel=egf&parent=localhost')).toBe(true);
		expect(isOfficialPlayer('https://www.youtube-nocookie.com/embed/abc')).toBe(true);
		expect(isOfficialPlayer('http://player.twitch.tv/?channel=egf')).toBe(false);
		expect(isOfficialPlayer('https://evil.example/player.twitch.tv')).toBe(false);
		expect(isOfficialPlayer('javascript:alert(1)')).toBe(false);
	});

	it('names a calendar broadcast by its id, a channel by its player', () => {
		expect(
			streamWindowUrl(
				{ event: { id: 'cup' }, board: 'ogs-7', embedUrl: 'x', title: 'Cup' },
				'/GoTV'
			)
		).toBe('/GoTV/stream?e=cup&b=ogs-7');
		expect(
			streamWindowUrl({ embedUrl: 'https://player.twitch.tv/?channel=egf', title: 'EGF' }, '')
		).toBe('/stream?u=https%3A%2F%2Fplayer.twitch.tv%2F%3Fchannel%3Degf&t=EGF');
	});
});
