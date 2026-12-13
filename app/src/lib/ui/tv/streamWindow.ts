// The stream window (routes/stream, 13.12.2026): its address and what it may show.

const TWITCH_CHANNEL = /^[A-Za-z0-9_]{1,25}$/;
const TWITCH_VIDEO = /^v?\d{1,12}$/;
const YOUTUBE_VIDEO = /^[\w-]{11}$/;
const YOUTUBE_CHANNEL = /^UC[\w-]{22}$/;

// Only the official players (rules in AGENTS.md), and only as GoTV builds
// them: the address is read for its channel or video and written anew - a
// link cannot load any other page of these hosts (Codex review, 13.12.2026).
export function officialPlayer(address: string, host: string): string | null {
	let url: URL;
	try {
		url = new URL(address);
	} catch {
		return null;
	}
	if (url.protocol !== 'https:' || url.port || url.username || url.password) return null;
	const parent = encodeURIComponent(host);
	if (url.hostname === 'player.twitch.tv' && url.pathname === '/') {
		const channel = url.searchParams.get('channel');
		const video = url.searchParams.get('video');
		if (channel && !video && TWITCH_CHANNEL.test(channel))
			return `https://player.twitch.tv/?channel=${channel}&parent=${parent}`;
		if (video && !channel && TWITCH_VIDEO.test(video))
			return `https://player.twitch.tv/?video=${video}&parent=${parent}`;
		return null;
	}
	if (url.hostname === 'www.youtube-nocookie.com') {
		const id = url.pathname.match(/^\/embed\/([^/]+)$/)?.[1] ?? '';
		const channel = url.searchParams.get('channel') ?? '';
		if (id === 'live_stream' && YOUTUBE_CHANNEL.test(channel))
			return `https://www.youtube-nocookie.com/embed/live_stream?channel=${channel}`;
		if (YOUTUBE_VIDEO.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
	}
	return null;
}

export function isOfficialPlayer(address: string): boolean {
	return officialPlayer(address, 'localhost') !== null;
}

// The address of the stream window for a stream (routes/stream); `d` is the
// board delay the card had, so the window starts with it.
export function streamWindowUrl(
	stream: {
		event?: { id: string };
		board?: string | null;
		delay?: number;
		embedUrl: string;
		title: string;
	},
	base: string
): string {
	const query = new URLSearchParams(
		stream.event
			? {
					e: stream.event.id,
					...(stream.board ? { b: stream.board } : {}),
					// 0 too: "no delay" chosen in the card (Codex review)
					...(stream.delay !== undefined ? { d: String(stream.delay) } : {})
				}
			: { u: stream.embedUrl, t: stream.title }
	);
	return `${base}/stream?${query.toString()}`;
}

// The window itself; null when the browser kept it shut.
export function openStreamWindow(address: string): Window | null {
	return window.open(address, 'gotv-stream', 'popup,width=1100,height=560');
}
