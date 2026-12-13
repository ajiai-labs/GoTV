import { TvGameSubscriptions } from './TvGameSubscriptions';
describe('TV game subscriptions', () => {
	let state;
	let sent;
	let subscriptions;
	beforeEach(() => {
		state = {
			currentUser: {
				name: 'viewer'
			},
			clientState: {
				status: 'loggedIn',
				network: 'online'
			},
			channelMembership: {}
		};
		sent = [];
		subscriptions = new TvGameSubscriptions(
			() => state,
			(message) => sent.push(message)
		);
	});
	it('shares one JOIN and releases only the last viewer', () => {
		const first = subscriptions.observe(42);
		const second = subscriptions.observe(42);
		expect(sent).toEqual([
			{
				type: 'JOIN_REQUEST',
				channelId: 42
			}
		]);
		first();
		first();
		expect(sent).toHaveLength(1);
		second();
		expect(sent[1]).toEqual({
			type: 'UNJOIN_REQUEST',
			channelId: 42
		});
	});
	it('keeps a game another window still shows (the stream window, Codex 13.12.2026)', () => {
		const viewed = new Set();
		subscriptions = new TvGameSubscriptions(
			() => state,
			(message) => sent.push(message),
			(id) => viewed.has(id)
		);
		const release = subscriptions.observe(42);
		viewed.add(42);
		expect(subscriptions.observes(42)).toBe(true);
		release();
		expect(sent).toEqual([{ type: 'JOIN_REQUEST', channelId: 42 }]);
		expect(subscriptions.observes(42)).toBe(false);
	});
	it('preserves an existing channel subscription', () => {
		state.channelMembership[42] = {
			type: 'game',
			complete: true
		};
		subscriptions.observe(42)();
		expect(sent).toEqual([]);
	});
	it.each(['watchGameId', 'playGameId', 'reviewGameId'])(
		'preserves a game taken over by %s',
		(field) => {
			const release = subscriptions.observe(42);
			state[field] = 42;
			release();
			expect(sent).toEqual([
				{
					type: 'JOIN_REQUEST',
					channelId: 42
				}
			]);
		}
	);
	it('joins again when reopened before the old UNJOIN response arrives', () => {
		const release = subscriptions.observe(42);
		state.channelMembership[42] = {
			type: 'game',
			complete: true
		};
		release();
		subscriptions.observe(42);
		expect(sent.map((message) => message.type)).toEqual([
			'JOIN_REQUEST',
			'UNJOIN_REQUEST',
			'JOIN_REQUEST'
		]);
	});
	it('sends nothing offline and resubscribes after connection recovery', () => {
		const release = subscriptions.observe(42);
		state.channelMembership[42] = {
			type: 'game',
			complete: true
		};
		state.clientState.network = 'offline';
		release();
		subscriptions.observe(42)();
		expect(sent).toHaveLength(1);
		state.clientState.network = 'online';
		subscriptions.observe(42);
		expect(sent[1]).toEqual({
			type: 'JOIN_REQUEST',
			channelId: 42
		});
	});
	it('finishes cleanup after recovery when the viewer was closed offline', () => {
		const release = subscriptions.observe(42);
		state.clientState.network = 'offline';
		release();
		state.clientState.network = 'online';
		subscriptions.sync();
		subscriptions.sync();
		expect(sent).toEqual([
			{
				type: 'JOIN_REQUEST',
				channelId: 42
			},
			{
				type: 'UNJOIN_REQUEST',
				channelId: 42
			}
		]);
	});
});
