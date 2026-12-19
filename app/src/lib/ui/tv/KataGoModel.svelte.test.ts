import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import KataGoModel from './KataGoModel.svelte';

describe('KataGoModel: system requirements (Nutzer 14.12.2026, measured 19.12.2026)', () => {
	it('folded away, and on opening what each net needs', async () => {
		await render(KataGoModel);
		const needs = page.getByText('Systemvoraussetzungen');
		await expect.element(needs).toBeVisible();
		await expect.element(page.getByText(/98 MB Download/)).not.toBeVisible();
		await needs.click();
		await expect.element(page.getByText(/Standard \(b6\): läuft überall/)).toBeVisible();
		await expect
			.element(
				page.getByText(
					/Stark \(b18\): Grafikkarte mit WebGPU.*1 GB freier Grafikspeicher.*98 MB Download/
				)
			)
			.toBeVisible();
		await expect.element(page.getByText(/Ohne Grafikkarte/)).toBeVisible();
		await expect.element(page.getByText(/RX 7600/)).toBeVisible();
	});
});
