// The card a shared link of the web version shows (Reddit, forums, chats;
// 05.12.2026): OpenGraph and Twitter tags in app.html, absolute addresses,
// and the image in the size the platforms expect (1200 x 630).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const html = readFileSync(resolve(process.cwd(), 'src/app.html'), 'utf8');

function meta(attr: 'property' | 'name', key: string): string | null {
	const match = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="([^"]*)"`).exec(
		html.replace(/\s+/g, ' ')
	);
	return match ? match[1] : null;
}

describe('link preview card', () => {
	it('has title, description, address and image, all absolute', () => {
		expect(meta('property', 'og:title')).toMatch(/GoTV/);
		expect(meta('property', 'og:description')).toMatch(/Go/);
		expect(meta('property', 'og:url')).toBe('https://ajiai-labs.github.io/GoTV/');
		expect(meta('property', 'og:image')).toBe('https://ajiai-labs.github.io/GoTV/og-image.png');
		expect(meta('name', 'twitter:card')).toBe('summary_large_image');
	});

	it('ships the image in 1200 x 630', () => {
		const png = readFileSync(resolve(process.cwd(), 'static/og-image.png'));
		// PNG header: width and height as 32-bit numbers at bytes 16 and 20.
		expect(png.readUInt32BE(16)).toBe(1200);
		expect(png.readUInt32BE(20)).toBe(630);
	});
});
