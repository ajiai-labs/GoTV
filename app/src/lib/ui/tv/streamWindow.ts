// The stream window (routes/stream, 13.12.2026): its address and what it may show.

// Only the official players (rules in AGENTS.md): what a stream window shows.
export function isOfficialPlayer(address: string): boolean {
	try {
		const url = new URL(address);
		return (
			url.protocol === 'https:' &&
			['player.twitch.tv', 'www.youtube-nocookie.com'].includes(url.hostname)
		);
	} catch {
		return false;
	}
}

// The address of the stream window for a stream (routes/stream).
export function streamWindowUrl(
	stream: { event?: { id: string }; board?: string | null; embedUrl: string; title: string },
	base: string
): string {
	const query = new URLSearchParams(
		stream.event
			? { e: stream.event.id, ...(stream.board ? { b: stream.board } : {}) }
			: { u: stream.embedUrl, t: stream.title }
	);
	return `${base}/stream?${query.toString()}`;
}
