import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { execSync } from 'node:child_process';

// GitHub Pages serves the web version under /GoTV; the desktop server and the
// development server serve it at the root. BASE_PATH="/GoTV" for Pages builds.
const base = (process.env.BASE_PATH ?? '') as '' | `/${string}`;

// Which GoTV this build is (shown under "Über GoTV"): git describe against
// the release tags, commit and its date. Set from outside (CI), it stays.
function git(args: string): string {
	try {
		return execSync(`git ${args}`, { stdio: ['ignore', 'pipe', 'ignore'] })
			.toString()
			.trim();
	} catch {
		return '';
	}
}
process.env.VITE_GOTV_DESCRIBE ??= git("describe --tags --match 'desktop-v*' --long");
process.env.VITE_GOTV_COMMIT ??= git('log -1 --format=%h');
process.env.VITE_GOTV_DATE ??= git('log -1 --format=%cI');

// Component tests run in real browsers: Chromium, and WebKit (Safari's engine,
// as on the iPad) wherever its system libraries are installed (the CI does).
const browsers = (process.env.TEST_BROWSERS ?? 'chromium').split(',').map((browser) => ({
	browser: browser.trim() as 'chromium' | 'webkit' | 'firefox',
	headless: true
}));

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// A single-page app: every path falls back to index.html, so /tv,
			// /watch etc. work on GitHub Pages (404.html) and behind the desktop
			// server's SPA fallback.
			adapter: adapter({ fallback: 'index.html' }),
			paths: { base },
			// Offline support only for the web version (src/lib/util/serviceWorker.ts);
			// the desktop app serves itself and the dev server must not cache.
			serviceWorker: { register: false },
			// Look for a newer published version every 10 minutes: once there is
			// one, the next page change loads it whole instead of old parts.
			version: { pollInterval: 10 * 60_000 }
		})
	],
	// Development: KGS through the non-browser endpoint /json/access, like the
	// desktop proxy (desktop/goTV_local.py). KGS answers 403 as soon as an
	// Origin header other than its own website is present, so the proxy drops
	// it - measured and explained in AGENTS.md ("Proxy-Begründung").
	server: {
		proxy: {
			'/json/access': {
				target: 'https://www.gokgs.com',
				changeOrigin: true,
				cookieDomainRewrite: '',
				configure: (proxy) => {
					proxy.on('proxyReq', (request) => request.removeHeader('origin'));
				}
			},
			// KGS game records (no CORS there), like /kgs-sgf/ of the local servers.
			'/kgs-sgf/': {
				target: 'https://files.gokgs.com',
				changeOrigin: true,
				rewrite: (path) => path.replace(/^\/kgs-sgf/, '')
			}
		}
	},
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'client',
					browser: {
						enabled: true,
						provider: playwright(),
						instances: browsers
					},
					include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
					exclude: ['src/lib/server/**'],
					// Tests look for the German texts (src/lib/i18n/testSetup.ts).
					setupFiles: ['src/lib/i18n/testSetup.ts', 'src/lib/model/kataGoCacheTestSetup.ts']
				}
			},

			{
				extends: './vite.config.ts',
				test: {
					// Logic tests (taken over from the old app's Jest suite): a
					// browser-like DOM for localStorage, window, Blob and FileReader.
					name: 'unit',
					environment: 'jsdom',
					globals: true,
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}'],
					setupFiles: ['src/lib/i18n/testSetup.ts', 'src/lib/model/kataGoCacheTestSetup.ts']
				}
			}
		]
	}
});
