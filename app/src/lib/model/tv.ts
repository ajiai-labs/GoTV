import {
	_resetTwitchAnswers,
	applyTwitchAnswers,
	askTwitch,
	loadTwitchAnswers,
	saveTwitchAnswers,
	TWITCH_SCHEDULES
} from './twitchSchedule';
import { startOfDay, endOfDay } from 'date-fns';
import { normalizeUrl } from '../util/urls';
import type { GameChannel, GameRole, Room, Index } from './types';
import { validateChannelKind, validateChannelSchedule } from './tvChannels';
import type { ChannelKind, ChannelSlot } from './tvChannels';
import { config, isDesktop } from '../config';
// All games from the received game lists that are actually in progress:
// not over and with both a black and a white player
export function getLiveGames(games: Array<GameChannel>): Array<GameChannel> {
	return games.filter((game) => {
		const { players } = game;

		if (!players || game.over) {
			return false;
		}

		return !!(players.black && players.white);
	});
}
// TV -> Live is reserved for broadcasts, not "any strong game currently in
// progress" (that's what Watch is for): KGS-flagged server events that are
// actually ongoing AND real games - relayed tournament games, never KGS Plus
// lectures or reviews (those carry the event flag too). No rank threshold:
// a relayed tournament game is strong by definition (Andreas, 13.11.2026).
const REAL_GAME_TYPES = ['ranked', 'free', 'tournament'];
export function getLiveEventGames(games: Array<GameChannel>): Array<GameChannel> {
	return getLiveGames(games).filter(
		(game) => !!game.event && REAL_GAME_TYPES.indexOf(game.type) !== -1
	);
}
// ---------------------------------------------------------------------------
// TV event calendar
// ---------------------------------------------------------------------------
export type TvPlatform = 'youtube' | 'twitch' | 'other';
export type TvEvent = {
	id: string;
	name: string;
	date_start: string;
	date_end?: string;
	platform: TvPlatform;
	stream_url: string;
	video_id?: string;
	sgf_url?: string;
	notes?: string;
	// After the tournament (28.11.2026): its winner (EGF Grand Prix page,
	// shown only on request - no spoiler) and a page with its results (by
	// hand, e.g. the tournament card in the European Go Database).
	winner?: string;
	results_url?: string;
	channel?: {
		platform: 'youtube' | 'twitch';
		id: string;
	};
	start?: string;
	source?: string;
	region?: 'de' | 'intl';
	// Which KGS boards belong to this broadcast (exact match, case-insensitive):
	// the KGS room the games are relayed in and/or the players' KGS names.
	kgs_room?: string;
	kgs_players?: Array<string>;
	// An explicitly assigned OGS board; never a query for arbitrary live games.
	ogs_game_id?: number;
	// Or the OGS user names of the players: the board is then the game between
	// exactly these players that started during the broadcast (see
	// OgsGameFinder) - for series whose game ids exist only once a game starts.
	ogs_players?: Array<string>;
	// Finished OGS games of this event to replay (e.g. from the tournament
	// page), for when the players' OGS names are not known.
	ogs_game_ids?: Array<number>;
	// With "start": how long the broadcast runs (default LIVE_DEFAULT_MINUTES).
	duration_minutes?: number;
	// Where it is (Nutzer 19.12.2026, pick your country): ISO 3166 code
	// ("DE", "FR"; none for broadcasts and tournaments open to all), city and
	// place (venue, address) of a tournament on site, or online: true.
	country?: string;
	city?: string;
	place?: string;
	online?: boolean;
};
const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{6,}$/;
// Live window for events with a precise start time (see getLiveWindow).
const LIVE_LEAD_MS = 15 * 60 * 1000; // pre-show: count as live 15 min early

const LIVE_DEFAULT_MINUTES = 240; // a round incl. commentary, if not given

const MAX_DURATION_MINUTES = 48 * 60;
// a city or a venue with its address, never a whole text
const MAX_PLACE = 200;

function isStringList(value: unknown): boolean {
	return Array.isArray(value) && value.every((item) => typeof item === 'string' && !!item.trim());
}

// Returns a valid TvEvent, or null if the entry is unusable (caller logs + skips)
export function validateTvEvent(value: Record<string, any>): TvEvent | null | undefined {
	if (typeof value !== 'object' || value === null) {
		return null;
	}

	if (typeof value.id !== 'string' || !value.id) {
		return null;
	}

	if (typeof value.name !== 'string' || !value.name) {
		return null;
	}

	if (typeof value.date_start !== 'string' || isNaN(Date.parse(value.date_start))) {
		return null;
	}

	if (
		value.date_end !== undefined &&
		value.date_end !== null &&
		(typeof value.date_end !== 'string' || isNaN(Date.parse(value.date_end)))
	) {
		return null;
	}

	if (value.platform !== 'youtube' && value.platform !== 'twitch' && value.platform !== 'other') {
		return null;
	}

	if (typeof value.stream_url !== 'string' || !value.stream_url) {
		return null;
	}

	for (const key of ['video_id', 'sgf_url', 'notes', 'source', 'winner', 'results_url']) {
		if (value[key] !== undefined && value[key] !== null && typeof value[key] !== 'string') {
			return null;
		}
	}

	if (
		value.start !== undefined &&
		value.start !== null &&
		(typeof value.start !== 'string' || isNaN(Date.parse(value.start)))
	) {
		return null;
	}

	if (
		value.region !== undefined &&
		value.region !== null &&
		value.region !== 'de' &&
		value.region !== 'intl'
	) {
		return null;
	}

	let channel;

	if (value.channel !== undefined && value.channel !== null) {
		if (
			typeof value.channel !== 'object' ||
			(value.channel.platform !== 'youtube' && value.channel.platform !== 'twitch') ||
			typeof value.channel.id !== 'string' ||
			!value.channel.id
		) {
			return null;
		}

		channel = {
			platform: value.channel.platform,
			id: value.channel.id
		};
	}

	if (
		value.kgs_room !== undefined &&
		value.kgs_room !== null &&
		(typeof value.kgs_room !== 'string' || !value.kgs_room.trim())
	) {
		return null;
	}

	if (
		value.kgs_players !== undefined &&
		value.kgs_players !== null &&
		!isStringList(value.kgs_players)
	) {
		return null;
	}

	if (
		value.ogs_game_id !== undefined &&
		value.ogs_game_id !== null &&
		(typeof value.ogs_game_id !== 'number' ||
			!Number.isInteger(value.ogs_game_id) ||
			value.ogs_game_id <= 0)
	) {
		return null;
	}

	if (
		value.ogs_players !== undefined &&
		value.ogs_players !== null &&
		!isStringList(value.ogs_players)
	) {
		return null;
	}

	if (
		value.ogs_game_ids !== undefined &&
		value.ogs_game_ids !== null &&
		!(
			Array.isArray(value.ogs_game_ids) &&
			value.ogs_game_ids.every((gameId) => Number.isInteger(gameId) && gameId > 0)
		)
	) {
		return null;
	}

	if (
		value.duration_minutes !== undefined &&
		value.duration_minutes !== null &&
		(typeof value.duration_minutes !== 'number' ||
			!(value.duration_minutes > 0) ||
			value.duration_minutes > MAX_DURATION_MINUTES)
	) {
		return null;
	}

	const event: TvEvent = {
		id: value.id,
		name: value.name,
		date_start: value.date_start,
		platform: value.platform,
		stream_url: value.stream_url
	};

	if (value.date_end) {
		event.date_end = value.date_end;
	}

	if (value.video_id) {
		event.video_id = value.video_id;
	}

	if (value.sgf_url) {
		event.sgf_url = value.sgf_url;
	}

	if (value.notes) {
		event.notes = value.notes;
	}

	if (value.winner && value.winner.trim()) {
		event.winner = value.winner.trim();
	}

	if (value.results_url && /^https:\/\//.test(value.results_url)) {
		event.results_url = value.results_url;
	}

	if (channel) {
		event.channel = channel;
	}

	if (value.start) {
		event.start = value.start;
	}

	if (value.source) {
		event.source = value.source;
	}

	if (value.region) {
		event.region = value.region;
	}

	if (value.kgs_room) {
		event.kgs_room = value.kgs_room.trim();
	}

	if (value.kgs_players && value.kgs_players.length) {
		event.kgs_players = value.kgs_players.map((name: string) => name.trim());
	}

	if (value.ogs_game_id) {
		event.ogs_game_id = value.ogs_game_id;
	}

	if (value.ogs_players && value.ogs_players.length) {
		event.ogs_players = value.ogs_players.map((name: string) => name.trim());
	}

	if (value.ogs_game_ids && value.ogs_game_ids.length) {
		event.ogs_game_ids = value.ogs_game_ids.slice();
	}

	if (value.duration_minutes) {
		event.duration_minutes = value.duration_minutes;
	}

	// Where it is (Nutzer 19.12.2026): a broken value is left out, the event stays.
	if (typeof value.country === 'string' && /^[A-Z]{2}$/.test(value.country)) {
		event.country = value.country;
	}

	for (const key of ['city', 'place'] as const) {
		const text: unknown = value[key];
		if (typeof text === 'string' && text.trim()) event[key] = text.trim().slice(0, MAX_PLACE);
	}

	if (value.online === true) {
		event.online = true;
	}

	return event;
}
// Whether the calendar links this broadcast to an OGS board (id or players).
export function hasOgsBoard(event: TvEvent): boolean {
	return !!(event.ogs_game_id || (event.ogs_players && event.ogs_players.length));
}
// Go TV only shows broadcasts with a video channel (Andreas, 13.11.2026):
// YouTube or Twitch, as a video/stream URL or a live channel. A tournament
// page without video ("other") stays out of Live and the calendar.
export function hasVideoStream(event: TvEvent): boolean {
	return event.platform === 'youtube' || event.platform === 'twitch' || !!event.channel;
}
// The OGS games to replay for an event, if they are listed by number
// (ogs_game_ids, or the single linked ogs_game_id). null: none listed.
export function getOgsReplayIds(event: TvEvent): Array<number> | null | undefined {
	if (event.ogs_game_ids && event.ogs_game_ids.length) {
		return event.ogs_game_ids;
	}

	return event.ogs_game_id ? [event.ogs_game_id] : null;
}
// Whether finished OGS games of this event can be replayed: listed by
// number, or found through the players' names (see OgsTvSource).
export function hasOgsReplay(event: TvEvent): boolean {
	return !!(getOgsReplayIds(event) || (event.ogs_players && event.ogs_players.length));
}
// Whether the calendar links boards to this event (KGS room/players, OGS).
export function hasLinkedBoard(event: TvEvent): boolean {
	return !!(
		event.kgs_room ||
		(event.kgs_players && event.kgs_players.length) ||
		hasOgsBoard(event)
	);
}
// TV -> Live shows what can be watched right now: a video channel, a linked
// board, or both. Big tournaments without a stream count with their boards
// (Andreas, 17.11.2026); an event with neither stays in the calendar only.
export function isWatchable(event: TvEvent): boolean {
	return hasVideoStream(event) || hasLinkedBoard(event);
}
// region's effective value for display/grouping purposes - missing on an
// event (e.g. every hand-maintained entry predating this field) means
// "intl", not an error (see validateTvEvent).
export function getEventRegion(event: TvEvent): 'de' | 'intl' {
	return event.region === 'de' ? 'de' : 'intl';
}
// ---------------------------------------------------------------------------
// TV channels: a standing roster of YouTube/Twitch channels, independent of
// any specific event's dates (events.json's "channels" array). Shown in the
// "Kanäle" tab, apart from the tournament calendar - see ChannelsView.
// ---------------------------------------------------------------------------
export type TvChannel = {
	id: string;
	name: string;
	platform: 'youtube' | 'twitch';
	url: string;
	channel_id: string;
	notes?: string;
	// "player": a player's own channel; otherwise a federation/tournament.
	kind?: ChannelKind;
	// Fixed weekly air times in German time - see tvChannels.js.
	schedule?: Array<ChannelSlot>;
};
// Returns a valid TvChannel, or null if the entry is unusable (caller logs
// + skips - same contract as validateTvEvent).
export function validateTvChannel(value: Record<string, any>): TvChannel | null | undefined {
	if (typeof value !== 'object' || value === null) {
		return null;
	}

	if (typeof value.id !== 'string' || !value.id) {
		return null;
	}

	if (typeof value.name !== 'string' || !value.name) {
		return null;
	}

	if (value.platform !== 'youtube' && value.platform !== 'twitch') {
		return null;
	}

	if (typeof value.url !== 'string' || !value.url) {
		return null;
	}

	if (typeof value.channel_id !== 'string' || !value.channel_id) {
		return null;
	}

	if (value.notes !== undefined && value.notes !== null && typeof value.notes !== 'string') {
		return null;
	}

	let kind = null;

	if (value.kind !== undefined && value.kind !== null) {
		kind = validateChannelKind(value.kind);

		if (!kind) {
			return null;
		}
	}

	const schedule = validateChannelSchedule(value.schedule);

	if (!schedule) {
		return null;
	}

	const channel: TvChannel = {
		id: value.id,
		name: value.name,
		platform: value.platform,
		url: value.url,
		channel_id: value.channel_id
	};

	if (value.notes) {
		channel.notes = value.notes;
	}

	if (kind) {
		channel.kind = kind;
	}

	if (schedule.length) {
		channel.schedule = schedule;
	}

	return channel;
}
// The community-editable calendar: anyone can open a pull request against
// this file without a client release. raw.githubusercontent.com always
// sends Access-Control-Allow-Origin: *, so this is fetchable directly from
// the browser - no proxy needed.
export const REMOTE_EVENTS_URL =
	'https://raw.githubusercontent.com/ajiai-labs/GoTV/master/public/tv/events.json';
// Absolute, so it also resolves when the page itself is at /tv/; under a
// sub-path (GitHub Pages: /GoTV) PUBLIC_URL carries it.
const LOCAL_EVENTS_URL = config.basePath + '/tv/events.json';
const EVENTS_CACHE_MS = 60 * 60 * 1000; // 1 hour

// A recent video of a YouTube channel (events.json "videos", filled daily
// from the channel's official feed by tools/youtube_videos.py, 28.11.2026):
// recordings of tournament rounds, lectures and announced live streams.
export type TvVideo = {
	channel: string; // TvChannel id
	videoId: string;
	title: string;
	published: string; // ISO time
};

export function validateTvVideo(value: unknown): TvVideo | null {
	if (!value || typeof value !== 'object') return null;
	const raw = value as Record<string, unknown>;
	if (typeof raw.channel !== 'string' || !raw.channel) return null;
	if (typeof raw.video_id !== 'string' || !YOUTUBE_ID_RE.test(raw.video_id)) return null;
	if (typeof raw.title !== 'string' || !raw.title.trim()) return null;
	if (typeof raw.published !== 'string' || Number.isNaN(Date.parse(raw.published))) return null;
	return {
		channel: raw.channel,
		videoId: raw.video_id,
		title: raw.title.trim(),
		published: raw.published
	};
}

// The newest videos of the known channels, newest first: at most `limit`,
// at most `perChannel` of one channel (a busy channel must not push the
// tournament recordings of the others out), not older than `maxDays`.
export function getRecentVideos(
	videos: Array<TvVideo>,
	channels: Array<TvChannel>,
	now: Date,
	limit = 12,
	maxDays = 45,
	perChannel = 3
): Array<TvVideo & { channelName: string }> {
	const names = new Map(channels.map((channel) => [channel.id, channel.name]));
	const oldest = now.getTime() - maxDays * 24 * 60 * 60 * 1000;
	const counts = new Map<string, number>();
	return videos
		.filter((video) => names.has(video.channel) && Date.parse(video.published) >= oldest)
		.sort((a, b) => Date.parse(b.published) - Date.parse(a.published))
		.filter((video) => {
			const count = counts.get(video.channel) ?? 0;
			counts.set(video.channel, count + 1);
			return count < perChannel;
		})
		.slice(0, limit)
		.map((video) => ({ ...video, channelName: names.get(video.channel) ?? '' }));
}

type TvData = {
	events: Array<TvEvent>;
	channels: Array<TvChannel>;
	videos: Array<TvVideo>;
};
let _tvDataCache:
	| {
			data: TvData;
			fetchedAt: number;
			// which request it came with
			number: number;
	  }
	| null
	| undefined = null;
// Events and channels are asked for at the same moment (TvScreen loads
// both): they share one request instead of fetching the file twice.
let _tvDataPending: Promise<TvData> | null | undefined = null;
let _tvDataNumber = 0;

// An imported entry (e.g. the daily Twitch schedule import) that describes
// the same broadcast as a hand-maintained entry - same start time on the
// same channel - is dropped: the hand entry carries the boards and games
// and is kept after the import forgets the date. Between two imports the
// Speed Go bracket wins over the Twitch schedule (see getSourceRank).
// Which of several entries for the same broadcast stays: a hand entry
// first, then the Speed Go bracket import (players and games), then any
// other import (e.g. the Twitch schedule, which only has a title).
function getSourceRank(event: TvEvent): number {
	if (!event.source) {
		return 0;
	}

	return event.source === 'speedgo' ? 1 : 2;
}

export function dropImportedDuplicates(events: Array<TvEvent>): Array<TvEvent> {
	const broadcastKey = (event: TvEvent) => {
		const start = event.start ? Date.parse(event.start) : NaN;

		if (isNaN(start)) {
			return null;
		}

		const where = event.channel
			? event.channel.platform + '/' + event.channel.id.toLowerCase()
			: event.stream_url.toLowerCase();
		return start + '@' + where;
	};

	const bestRank: Record<string, number> = {};

	for (const event of events) {
		const key = broadcastKey(event);

		if (key) {
			const rank = getSourceRank(event);
			bestRank[key] = key in bestRank ? Math.min(bestRank[key], rank) : rank;
		}
	}

	return events.filter((event) => {
		const key = broadcastKey(event);
		return !key || !event.source || getSourceRank(event) <= bestRank[key];
	});
}

// The whole answer within this time, the body included: a transfer that stops
// halfway would keep "Aktualisieren" locked for good (Codex, 19.12.2026).
const EVENTS_TIMEOUT_MS = 20_000;

function fetchAndValidateTvData(url: string, fresh: boolean): Promise<TvData> {
	return fetch(url, {
		...(fresh ? { cache: 'no-cache' as const } : {}),
		signal: AbortSignal.timeout(EVENTS_TIMEOUT_MS)
	})
		.then((res) => {
			if (!res.ok) {
				throw new Error('HTTP ' + res.status);
			}

			return res.json();
		})
		.then((data) => {
			const rawEvents = data && Array.isArray(data.events) ? data.events : [];
			const events: Array<TvEvent> = [];

			for (const raw of rawEvents) {
				const event = validateTvEvent(raw);

				if (event) {
					events.push(event);
				} else {
					console.log('[tv] Skipping invalid calendar entry:', raw);
				}
			}

			// "channels" is a newer, second top-level array. An older
			// events.json (e.g. the remote copy before this field existed) has
			// none at all - that's an empty list, not an error.
			const rawChannels = data && Array.isArray(data.channels) ? data.channels : [];
			const channels: Array<TvChannel> = [];

			for (const raw of rawChannels) {
				const channel = validateTvChannel(raw);

				if (channel) {
					channels.push(channel);
				} else {
					console.log('[tv] Skipping invalid channel entry:', raw);
				}
			}

			// "videos" (28.11.2026) - missing in older copies: none.
			const rawVideos = data && Array.isArray(data.videos) ? data.videos : [];
			const videos = rawVideos
				.map(validateTvVideo)
				.filter((video: TvVideo | null): video is TvVideo => !!video);

			return {
				events,
				channels,
				videos
			};
		});
}

// Loads and validates the Go TV calendar data (events + standing channels):
// the remote copy on GitHub first (see REMOTE_EVENTS_URL), falling back to
// the bundled public/tv/events.json when offline or the remote fetch fails
// for any reason (network error, non-2xx, bad JSON, no valid entries after
// validation still counts as a successful - if empty - result, not a
// failure). Same validation either way. Successful results are cached in
// memory for an hour.
function fetchTvData(fresh = false): Promise<TvData> {
	// The desktop timer updates the installed local copy without a new build.
	// The Tauri desktop apps have no such timer: VITE_EVENTS_REMOTE_FIRST
	// makes them load from GitHub first, like the web version.
	const localFirst = isDesktop() && !config.eventsRemoteFirst;
	const cacheMs = localFirst ? 5 * 60 * 1000 : EVENTS_CACHE_MS;

	if (!fresh && _tvDataCache && Date.now() - _tvDataCache.fetchedAt < cacheMs) {
		return Promise.resolve(_tvDataCache.data);
	}

	if (!fresh && _tvDataPending) {
		return _tvDataPending;
	}

	const number = ++_tvDataNumber;
	const pending: Promise<TvData> = fetchAndValidateTvData(
		localFirst ? LOCAL_EVENTS_URL : REMOTE_EVENTS_URL,
		fresh
	)
		.catch((err) => {
			console.log('[tv] Primary events.json unavailable, trying fallback:', err);
			return fetchAndValidateTvData(localFirst ? REMOTE_EVENTS_URL : LOCAL_EVENTS_URL, fresh);
		})
		.then((data) => {
			// An answer overtaken by a later one changes nothing.
			if (number > (_tvDataCache?.number ?? 0)) {
				_tvDataCache = { data, fetchedAt: Date.now(), number };
			}
			return _tvDataCache?.data ?? data;
		})
		.finally(() => {
			if (_tvDataPending === pending) _tvDataPending = null;
		});
	_tvDataPending = pending;
	return pending;
}

// "Aktualisieren" on Live and in the calendar: the calendar file again and the
// Twitch schedules directly. added: broadcasts not known before; missing: how
// many Twitch channels did not answer (they stay as they were).
export async function refreshTvData(): Promise<{ added: number; missing: number }> {
	const before = _tvDataCache && new Set(getShownEvents(_tvDataCache.data).map(({ id }) => id));
	const at = Date.now();
	const [answers, data] = await Promise.all([askTwitch(), fetchTvData(true)]);
	saveTwitchAnswers(answers, data.events, at);
	const events = getShownEvents(data);
	return {
		added: before ? events.filter(({ id }) => !before.has(id)).length : 0,
		missing: TWITCH_SCHEDULES.length - Object.keys(answers).length
	};
}

// The file's events with Twitch's answers, each broadcast once. Worked out
// when asked, so an answer ends in time and other windows see it at once; the
// same list again while nothing changed.
let _shown: { data: TvData; answers: string; events: Array<TvEvent> } | null = null;
function getShownEvents(data: TvData): Array<TvEvent> {
	const answers = loadTwitchAnswers();
	const key = JSON.stringify(Object.entries(answers).map(([source, { at }]) => [source, at]));
	if (_shown?.data !== data || _shown.answers !== key) {
		const events = dropImportedDuplicates(applyTwitchAnswers(data.events, answers));
		_shown = { data, answers: key, events };
	}
	return _shown.events;
}

export function fetchTvEvents(): Promise<Array<TvEvent>> {
	return fetchTvData().then(getShownEvents);
}
// The standing channel roster (see TvChannel) - same source file and cache
// as fetchTvEvents(), always available regardless of any event's dates.
export function fetchTvChannels(): Promise<Array<TvChannel>> {
	return fetchTvData().then((data) => data.channels);
}
// The newest videos of the YouTube channels - same file and cache.
export function fetchTvVideos(): Promise<Array<TvVideo>> {
	return fetchTvData().then((data) => data.videos);
}
// Test-only: the module-level cache above would otherwise leak between
// tests (and between e.g. repeated dev-harness reloads in the same tab).
export function _resetTvEventsCache() {
	_tvDataCache = null;
	_tvDataPending = null;
	_shown = null;
	_resetTwitchAnswers();
}
// Extract a YouTube video id from a watch/share/embed/live/shorts URL.
// Channel URLs (@handle, /channel/..., /user/...) are not embeddable -> null.
export function getYouTubeVideoId(url: string): string | null | undefined {
	let parsed;

	try {
		parsed = new URL(url);
	} catch {
		return null;
	}

	const host = parsed.hostname.replace(/^www\./, '');

	if (host === 'youtu.be') {
		const id = parsed.pathname.split('/')[1];
		return id && YOUTUBE_ID_RE.test(id) ? id : null;
	}

	if (host !== 'youtube.com' && host !== 'm.youtube.com') {
		return null;
	}

	if (parsed.pathname === '/watch') {
		const id = parsed.searchParams.get('v');
		return id && YOUTUBE_ID_RE.test(id) ? id : null;
	}

	const parts = parsed.pathname.split('/');

	if ((parts[1] === 'embed' || parts[1] === 'live' || parts[1] === 'shorts') && parts[2]) {
		return YOUTUBE_ID_RE.test(parts[2]) ? parts[2] : null;
	}

	return null;
}
// Extract a Twitch channel name from a twitch.tv URL, or null for
// video/clip links or unrelated URLs
export function getTwitchChannel(url: string): string | null | undefined {
	let parsed;

	try {
		parsed = new URL(url);
	} catch {
		return null;
	}

	const host = parsed.hostname.replace(/^www\./, '');

	if (host !== 'twitch.tv' && host !== 'm.twitch.tv') {
		return null;
	}

	const parts = parsed.pathname.split('/');
	const name = parts[1];

	if (!name || name === 'videos' || name === 'clip' || name === 'directory' || name === 'p') {
		return null;
	}

	return name;
}
// When an event counts as live. With a precise "start" on a single day:
// from 15 min before start until start + duration_minutes (default 4 h) -
// a 19:00 broadcast is not "live" all morning. Date-only events and
// multi-day events (no per-day times in events.json) stay whole days.
export function getLiveWindow(event: TvEvent): {
	start: Date;
	end: Date;
} {
	const dayStart = new Date(event.date_start);
	const dayEnd = event.date_end ? new Date(event.date_end) : dayStart;

	if (event.start && isSingleDay(event)) {
		const start = new Date(event.start).getTime();
		const minutes = event.duration_minutes || LIVE_DEFAULT_MINUTES;
		return {
			start: new Date(start - LIVE_LEAD_MS),
			end: new Date(start + minutes * 60 * 1000)
		};
	}

	return {
		start: startOfDay(dayStart),
		end: endOfDay(dayEnd)
	};
}

// Has it begun? The live window opens 15 minutes early, so stream and boards
// are at hand - but nothing runs yet (user, 12.12.2026).
export function hasStarted(event: TvEvent, now: Date): boolean {
	const begin =
		event.start && isSingleDay(event)
			? Date.parse(event.start)
			: getLiveWindow(event).start.getTime();
	return begin <= now.getTime();
}

// Only then a start time counts (see getLiveWindow).
function isSingleDay(event: TvEvent): boolean {
	const from = startOfDay(new Date(event.date_start)).getTime();
	return !event.date_end || startOfDay(new Date(event.date_end)).getTime() === from;
}

export function isEventLiveNow(event: TvEvent, now: Date): boolean {
	const { start, end } = getLiveWindow(event);
	const nowTime = now.getTime();
	return nowTime >= start.getTime() && nowTime <= end.getTime();
}

// Official embed URL for an event, or null if embedding is not possible
// (then the UI must only offer "Extern öffnen"). hostname is used for the
// Twitch parent parameter. A specific video_id always wins; failing that,
// while the event is live (today) its channel field (if set) embeds
// whatever that channel is currently streaming - last, falling back to
// whatever can be parsed out of stream_url itself.
export function getEmbedUrlForEvent(
	event: TvEvent,
	hostname?: string,
	now?: Date
): string | null | undefined {
	const host = hostname || 'localhost';
	const live = isEventLiveNow(event, now || new Date());

	if (event.platform === 'youtube') {
		const id = event.video_id || getYouTubeVideoId(event.stream_url);

		if (id) {
			return 'https://www.youtube-nocookie.com/embed/' + id;
		}

		if (live && event.channel && event.channel.platform === 'youtube') {
			return 'https://www.youtube-nocookie.com/embed/live_stream?channel=' + event.channel.id;
		}

		return null;
	}

	if (event.platform === 'twitch') {
		if (event.video_id) {
			return 'https://player.twitch.tv/?video=' + event.video_id + '&parent=' + host;
		}

		const channel = getTwitchChannel(event.stream_url);

		if (channel) {
			return 'https://player.twitch.tv/?channel=' + channel + '&parent=' + host;
		}

		if (live && event.channel && event.channel.platform === 'twitch') {
			return 'https://player.twitch.tv/?channel=' + event.channel.id + '&parent=' + host;
		}

		return null;
	}

	return null;
}
// Official embed URL for a standing channel (see TvChannel) - always
// defined, since a channel's platform+channel_id are required/validated
// fields (unlike TvEvent, where embedding can be impossible). Reuses the
// exact live-channel embed shapes from getEmbedUrlForEvent/415b1d7. There
// is no keyless, client-side way to know in advance whether the channel
// is actually broadcasting right now (see AGENTS.md roadmap item b) - if
// it isn't, the official player shows its own "offline" state once
// loaded; StreamEmbed's placeholder sets that expectation before the
// two-click load.
export function getEmbedUrlForChannel(channel: TvChannel, hostname?: string): string {
	const host = hostname || 'localhost';

	if (channel.platform === 'youtube') {
		return 'https://www.youtube-nocookie.com/embed/live_stream?channel=' + channel.channel_id;
	}

	return 'https://player.twitch.tv/?channel=' + channel.channel_id + '&parent=' + host;
}
const DAY_MS = 24 * 60 * 60 * 1000;
const ARCHIVE_AFTER_MS = 14 * DAY_MS;
// Tournaments with OGS games stay replayable for about three months.
export const REPLAY_KEEP_DAYS = 90;
export const REPLAY_KEEP_MS = REPLAY_KEEP_DAYS * DAY_MS;
// Groups events by time relative to now:
// today: live now (see getLiveWindow); upcoming: starts later;
// past: ended less than 14 days ago; archive: ended 14+ days ago but kept
// around (video_id or sgf_url - there's a recording to watch/replay)
// instead of disappearing like a plain past event with nothing to show.
export function groupEventsByTime(
	events: Array<TvEvent>,
	now: Date
): {
	today: Array<TvEvent>;
	upcoming: Array<TvEvent>;
	past: Array<TvEvent>;
	archive: Array<TvEvent>;
} {
	const groups: {
		today: Array<TvEvent>;
		upcoming: Array<TvEvent>;
		past: Array<TvEvent>;
		archive: Array<TvEvent>;
	} = {
		today: [],
		upcoming: [],
		past: [],
		archive: []
	};
	const nowTime = now.getTime();

	for (const event of events) {
		const window = getLiveWindow(event);

		if (isEventLiveNow(event, now)) {
			groups.today.push(event);
			continue;
		}

		if (nowTime < window.start.getTime()) {
			groups.upcoming.push(event);
			continue;
		}

		const ageMs = nowTime - window.end.getTime();

		if (ageMs < ARCHIVE_AFTER_MS) {
			groups.past.push(event);
		} else if (event.video_id || event.sgf_url || (hasOgsReplay(event) && ageMs < REPLAY_KEEP_MS)) {
			groups.archive.push(event);
		} // else: past its 14-day window with nothing recorded (or OGS games
		// older than REPLAY_KEEP_DAYS) - drop it
	}

	for (const key of ['today', 'upcoming', 'past', 'archive']) {
		groups[key as keyof typeof groups].sort(
			(a: TvEvent, b: TvEvent) =>
				new Date(a.date_start).getTime() - new Date(b.date_start).getTime()
		);
	}

	return groups;
}
// Splits events into the two Kalender-tab region groups (see
// TvEvent.region/getEventRegion) and sorts each by start date. Used by
// CalendarView for its own rendering only - independent of
// groupEventsByTime, which keeps its existing today/upcoming/past/archive
// semantics unchanged (the Live tab's getLiveEvents/getNextUpcomingEvent
// depend on that exact shape and are not affected by this grouping).
export function groupEventsByRegion(events: Array<TvEvent>): {
	de: Array<TvEvent>;
	intl: Array<TvEvent>;
} {
	const groups: {
		de: Array<TvEvent>;
		intl: Array<TvEvent>;
	} = {
		de: [],
		intl: []
	};

	for (const event of events) {
		groups[getEventRegion(event)].push(event);
	}

	for (const key of ['de', 'intl']) {
		groups[key as keyof typeof groups].sort(
			(a: TvEvent, b: TvEvent) =>
				new Date(a.date_start).getTime() - new Date(b.date_start).getTime()
		);
	}

	return groups;
}
// Calendar events that are live right now (the "today" bucket of
// groupEventsByTime - events.json only carries dates, not times of day).
export function getLiveEvents(events: Array<TvEvent>, now: Date): Array<TvEvent> {
	return groupEventsByTime(events, now).today;
}
// The soonest event that hasn't started yet, or null. Used for the Live tab's
// empty state ("Gerade keine Übertragung" + nächstes Event).
export function getNextUpcomingEvent(
	events: Array<TvEvent>,
	now: Date
): TvEvent | null | undefined {
	return groupEventsByTime(events, now).upcoming[0] || null;
}
// Whether a KGS event game belongs to a broadcast: explicit fields only
// (events.json kgs_room / kgs_players), compared exactly and
// case-insensitively. No guessing from event names any more - a game
// without a matching broadcast stays in Watch.
export function gameMatchesEvent(
	game: GameChannel,
	event: TvEvent,
	roomsById: Index<Room>
): boolean {
	const norm = (s: string | null | undefined) => (s || '').trim().toLowerCase();

	if (event.kgs_room) {
		const room = game.roomId ? roomsById[game.roomId] : null;

		if (room && room.name && norm(room.name) === norm(event.kgs_room)) {
			return true;
		}
	}

	if (event.kgs_players && game.players) {
		const wanted = event.kgs_players.map(norm);

		for (const role of Object.keys(game.players)) {
			const user = game.players[role as GameRole];

			if (user && user.name && wanted.indexOf(norm(user.name)) !== -1) {
				return true;
			}
		}
	}

	return false;
}
// The live video broadcast a watched KGS event game belongs to, or null.
export function getLiveEventForGame(
	game: GameChannel,
	events: Array<TvEvent>,
	roomsById: Index<Room>,
	now: Date
): TvEvent | null | undefined {
	if (!game.event) {
		return null;
	}

	const live = getLiveEvents(events, now).filter(hasVideoStream);
	return live.find((event) => gameMatchesEvent(game, event, roomsById)) || null;
}
export type TvBroadcast = {
	event: TvEvent;
	games: Array<GameChannel>;
};
// TV -> Live: every event that is live right now AND can be watched (video
// channel and/or linked boards, see isWatchable), each with the KGS boards
// relayed for it (may be none - e.g. an international tournament shown on
// YouTube only, or one whose boards are on OGS). KGS event games that
// match no broadcast are not part of Live. Keep finished boards still present
// in the list so the card can show their status during the live broadcast.
export function getLiveBroadcasts(
	games: Array<GameChannel>,
	events: Array<TvEvent>,
	roomsById: Index<Room>,
	now: Date
): Array<TvBroadcast> {
	const eventGames = games.filter(
		(game) =>
			game.event &&
			!game.deletedTime &&
			REAL_GAME_TYPES.indexOf(game.type) !== -1 &&
			game.players &&
			game.players.black &&
			game.players.white
	);
	return getLiveEvents(events, now)
		.filter(isWatchable)
		.map((event) => ({
			event,
			games: eventGames.filter((game) => gameMatchesEvent(game, event, roomsById))
		}));
}
// "Jetzt auf KGS" on Live (28.11.2026): KGS tournament games (game type
// "tournament", run by KGS's tournament director in their rooms) and games
// KGS marks as server events - also without a calendar entry or stream,
// which is why a KGS tournament could be missing from Live. Grouped by
// room, most boards first; games already shown on a broadcast card are left
// out. Only data KGS sends anyway (the game lists), no extra requests.
export type KgsNowGroup = {
	roomId: number | null;
	roomName: string | null;
	// A tournament room (or games of type "tournament"), else a server event.
	tournament: boolean;
	games: Array<GameChannel>;
};

export function getKgsNowGroups(
	games: Array<GameChannel>,
	roomsById: Index<Room>,
	shownIds: Iterable<number> = []
): Array<KgsNowGroup> {
	const shown = new Set(shownIds);
	const groups = new Map<number | null, KgsNowGroup>();
	for (const game of getLiveGames(games)) {
		if (game.deletedTime || shown.has(game.id) || game.tvSource === 'ogs') continue;
		const tournament = game.type === 'tournament';
		if (!tournament && !(game.event && REAL_GAME_TYPES.includes(game.type))) continue;
		const roomId = typeof game.roomId === 'number' ? game.roomId : null;
		const room = roomId !== null ? roomsById[roomId] : undefined;
		let group = groups.get(roomId);
		if (!group) {
			group = { roomId, roomName: room?.name || null, tournament: false, games: [] };
			groups.set(roomId, group);
		}
		group.tournament = group.tournament || tournament || !!room?.tournOnly;
		group.games.push(game);
	}
	return [...groups.values()].sort((a, b) => b.games.length - a.games.length);
}

// Is anything on Live right now? Same rule as the Live page (a broadcast
// with stream or boards in its live window) - lights the "Live" menu item.
export function hasLiveBroadcast(
	games: Array<GameChannel>,
	events: Array<TvEvent>,
	roomsById: Index<Room>,
	now: Date
): boolean {
	return getLiveBroadcasts(games, events, roomsById, now).some(({ event }) =>
		hasStarted(event, now)
	);
}
// ---------------------------------------------------------------------------
// Stream URLs from chat
// ---------------------------------------------------------------------------
export type StreamUrlInfo = {
	platform: 'youtube' | 'twitch' | 'other';
	embedUrl: string | null | undefined;
	externalUrl: string;
};
// Twitch video id from a twitch.tv/videos/<id> URL, or null
export function getTwitchVideoId(url: string): string | null | undefined {
	let parsed;

	try {
		parsed = new URL(normalizeUrl(url));
	} catch {
		return null;
	}

	const host = parsed.hostname.replace(/^www\./, '');

	if (host !== 'twitch.tv' && host !== 'm.twitch.tv') {
		return null;
	}

	const parts = parsed.pathname.split('/');

	if (parts[1] === 'videos' && parts[2] && /^\d+$/.test(parts[2])) {
		return parts[2];
	}

	return null;
}
// Info for an arbitrary stream URL from chat: official embed URL if possible,
// otherwise null (UI falls back to "Extern öffnen")
export function getStreamUrlInfo(url: string, hostname?: string): StreamUrlInfo {
	const externalUrl = normalizeUrl(url);
	const host = hostname || 'localhost';
	const youTubeId = getYouTubeVideoId(externalUrl);

	if (youTubeId) {
		return {
			platform: 'youtube',
			embedUrl: 'https://www.youtube-nocookie.com/embed/' + youTubeId,
			externalUrl
		};
	}

	const twitchVideoId = getTwitchVideoId(externalUrl);

	if (twitchVideoId) {
		return {
			platform: 'twitch',
			embedUrl: 'https://player.twitch.tv/?video=' + twitchVideoId + '&parent=' + host,
			externalUrl
		};
	}

	const twitchChannel = getTwitchChannel(externalUrl);

	if (twitchChannel) {
		return {
			platform: 'twitch',
			embedUrl: 'https://player.twitch.tv/?channel=' + twitchChannel + '&parent=' + host,
			externalUrl
		};
	}

	let normalizedHost: string;

	try {
		normalizedHost = new URL(externalUrl).hostname.replace(/^www\./, '');
	} catch {
		return {
			platform: 'other',
			embedUrl: null,
			externalUrl
		};
	}

	if (
		normalizedHost === 'youtube.com' ||
		normalizedHost === 'm.youtube.com' ||
		normalizedHost === 'youtu.be'
	) {
		return {
			platform: 'youtube',
			embedUrl: null,
			externalUrl
		};
	}

	if (normalizedHost === 'twitch.tv' || normalizedHost === 'm.twitch.tv') {
		return {
			platform: 'twitch',
			embedUrl: null,
			externalUrl
		};
	}

	return {
		platform: 'other',
		embedUrl: null,
		externalUrl
	};
}
// Chat/share URLs may spell the same channel or video differently.
export function getBroadcastForStream(
	broadcasts: Array<TvBroadcast>,
	url: string
): TvBroadcast | null | undefined {
	const normalized = normalizeUrl(url);
	const videoId = getYouTubeVideoId(normalized);
	const twitchChannel = getTwitchChannel(normalized);
	return (
		broadcasts.find(({ event }) => {
			if (normalized === normalizeUrl(event.stream_url)) {
				return true;
			}

			if (videoId) {
				return videoId === (event.video_id || getYouTubeVideoId(event.stream_url));
			}

			if (twitchChannel) {
				const channel =
					event.channel && event.channel.platform === 'twitch'
						? event.channel.id
						: getTwitchChannel(event.stream_url);
				return !!channel && channel.toLowerCase() === twitchChannel.toLowerCase();
			}

			return false;
		}) || null
	);
}
