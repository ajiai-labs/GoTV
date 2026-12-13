// "Herunterladen und verwenden" (user, 13.12.2026): the strong net through the
// desktop app's local service - the KataGo project's server does not allow a
// page to fetch it (no CORS). Goes on while you look at other pages of GoTV.
import { isStrongNet, STRONG_NET } from '#lib/model/kataGoNet.ts';
import { chooseKataGoNet } from './kataGoNet.svelte.ts';

class StrongNetDownload {
	running = $state(false);
	// bytes here so far
	received = $state(0);
	failed = $state(false);
	#abort = new AbortController();

	async start() {
		if (this.running) return;
		this.running = true;
		this.failed = false;
		this.received = 0;
		const abort = new AbortController();
		this.#abort = abort;
		try {
			const data = await this.#fetch(abort.signal);
			if (!(await isStrongNet(data))) throw new Error('not the expected file');
			if (abort.signal.aborted) return;
			await chooseKataGoNet(new File([data], STRONG_NET.file));
		} catch (err) {
			if (abort.signal.aborted) return;
			console.warn('[katago] the strong net did not arrive:', err);
			this.failed = true;
			abort.abort();
		} finally {
			if (this.#abort === abort) this.running = false;
		}
	}

	cancel() {
		this.#abort.abort();
		this.running = false;
	}

	async #fetch(signal: AbortSignal): Promise<ArrayBuffer> {
		const response = await fetch('/desktop/katago-net', {
			headers: { 'X-GoTV-Net': '1' },
			signal
		});
		// A local service from before this button answers with the start page.
		const type = response.headers.get('Content-Type');
		if (!response.ok || type !== 'application/octet-stream' || !response.body) {
			throw new Error(`HTTP ${response.status}, ${type}`);
		}
		const data = new Uint8Array(STRONG_NET.size);
		const reader = response.body.getReader();
		let at = 0;
		for (;;) {
			const { done, value } = await reader.read();
			if (done) break;
			if (at + value.length > data.length) throw new Error('too long');
			data.set(value, at);
			at += value.length;
			if (!signal.aborted) this.received = at;
		}
		if (at !== data.length) throw new Error(`only ${at} bytes`);
		return data.buffer;
	}
}

export const strongNet = new StrongNetDownload();
