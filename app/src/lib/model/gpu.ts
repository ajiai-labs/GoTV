// Whether KataGo can compute on a graphics card in this browser or app
// window (WebGPU with a real adapter). Without one it runs on the processor:
// there the strong b18 net is far too slow - GoTV must not recommend it.
// Linux release apps (WebKitGTK) have no WebGPU, Windows and macOS depend on
// the system's web view.
type Adapter = { info?: { vendor?: string; isFallbackAdapter?: boolean } };

let asked: Promise<boolean> | null = null;

export function hasGraphicsCard(): Promise<boolean> {
	asked ??= (async () => {
		try {
			const gpu = (navigator as { gpu?: { requestAdapter(): Promise<Adapter | null> } }).gpu;
			const adapter = await gpu?.requestAdapter();
			if (!adapter) return false;
			// SwiftShader: WebGPU computed by the processor.
			return !adapter.info?.isFallbackAdapter && adapter.info?.vendor !== 'google';
		} catch {
			return false;
		}
	})();
	return asked;
}

// Tests: ask again.
export function resetGraphicsCardForTests() {
	asked = null;
}
