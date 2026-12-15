// The receive loop must survive an empty KGS answer after a reconnect
// (network switch, standby) - it used to read the last message of an empty
// list, throw, and never poll again.
import { getInitialState, prepareSavedAppState } from './appState';
import { KgsClient } from './KgsClient';

describe('KgsClient.poll', () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it('keeps polling after an empty answer while reconnecting', async () => {
		const client = new KgsClient({ status: 'loggedIn', network: 'error', retryTimes: 2 });
		const receive = vi
			.spyOn(client, '_receiveMessages')
			.mockResolvedValueOnce([])
			.mockResolvedValue([{ type: 'HELLO' }]);
		const onMessages = vi.fn();
		client.setOnMessages(onMessages);

		await client.poll();
		expect(client.state).toMatchObject({ status: 'loggedIn', network: 'online', retryTimes: 0 });

		await vi.advanceTimersByTimeAsync(10);
		expect(receive.mock.calls.length).toBeGreaterThanOrEqual(2);
		expect(onMessages).toHaveBeenLastCalledWith([{ type: 'HELLO' }]);
	});

	it('still marks a reconnect that ends in a logout as an expired session', async () => {
		const client = new KgsClient({ status: 'loggedIn', network: 'error', retryTimes: 1 });
		vi.spyOn(client, '_receiveMessages').mockResolvedValue([{ type: 'LOGOUT' }]);
		const onMessages = vi.fn();
		client.setOnMessages(onMessages);

		await client.poll();
		expect(onMessages).toHaveBeenCalledWith([{ type: 'LOGOUT' }, { type: 'SESSION_EXPIRED' }]);
		expect(client.state.status).toBe('loggedOut');
	});

	it('takes a 502 (proxy timeout) as a broken connection to retry, not a lost session', async () => {
		class FakeXhr {
			status = 0;
			readyState = 0;
			responseText = '';
			onreadystatechange: (() => void) | null = null;
			constructor(private readonly answer: number) {}
			addEventListener() {}
			open() {}
			setRequestHeader() {}
			send() {
				this.status = this.answer;
				this.readyState = 4;
				this.onreadystatechange?.();
			}
		}
		let answer = 502;
		vi.stubGlobal(
			'XMLHttpRequest',
			class extends FakeXhr {
				constructor() {
					super(answer);
				}
			}
		);
		const client = new KgsClient({ status: 'loggedIn', network: 'online', retryTimes: 0 });
		await expect(client._receiveMessages()).rejects.toMatchObject({ type: 'networkError' });
		await client.poll();
		expect(client.state).toMatchObject({ status: 'loggedIn', network: 'error', retryTimes: 1 });
		// A 4xx still means KGS no longer knows this client.
		answer = 403;
		await expect(client._receiveMessages()).rejects.toMatchObject({ type: 'noClient' });
		vi.unstubAllGlobals();
	});

	it('tells whether the session went with a broken connection (06.12.2026)', async () => {
		// 502, then 204: KGS lost the session with the connection.
		const broken = new KgsClient({ status: 'loggedIn', network: 'error', retryTimes: 1 });
		vi.spyOn(broken, '_receiveMessages').mockRejectedValue({ type: 'noClient' });
		await broken.poll();
		expect(broken.state).toMatchObject({ status: 'loggedOut', lostAfterNetworkError: true });
		// 204 out of a quiet connection: logged in elsewhere, for example.
		const quiet = new KgsClient({ status: 'loggedIn', network: 'online', retryTimes: 0 });
		vi.spyOn(quiet, '_receiveMessages').mockRejectedValue({ type: 'noClient' });
		await quiet.poll();
		expect(quiet.state).toMatchObject({ status: 'loggedOut', lostAfterNetworkError: false });
	});

	it('knows a session that had expired before GoTV was opened (user, 15.12.2026)', async () => {
		// Restored from the last time: KGS has not answered yet.
		const saved = prepareSavedAppState(
			getInitialState({ status: 'loggedIn', network: 'online', retryTimes: 0, heard: true })
		).clientState;
		const old = new KgsClient(saved);
		vi.spyOn(old, '_receiveMessages').mockRejectedValue({ type: 'noClient' });
		await old.poll();
		expect(old.state).toMatchObject({ status: 'loggedOut', heard: false });
		// Lost while in use: that one is worth a warning everywhere.
		const live = new KgsClient(saved);
		vi.spyOn(live, '_receiveMessages')
			.mockResolvedValueOnce([])
			.mockRejectedValue({ type: 'noClient' });
		await live.poll();
		await vi.advanceTimersByTimeAsync(10);
		expect(live.state).toMatchObject({ status: 'loggedOut', heard: true });
	});

	it('drops a late answer of the old session after logging in again', async () => {
		const client = new KgsClient({ status: 'loggedIn', network: 'online', retryTimes: 0 });
		let answerOld: (msgs: Array<{ type: string }>) => void = () => {};
		vi.spyOn(client, '_receiveMessages').mockImplementationOnce(
			() => new Promise((resolve) => (answerOld = resolve))
		);
		vi.spyOn(client, 'sendMessage').mockResolvedValue(undefined);
		const onMessages = vi.fn();
		client.setOnMessages(onMessages);
		const oldPoll = client.poll(); // the old session's GET hangs
		await client.login('andy1975', 'secret'); // log out, log in again quickly
		client.setState({ status: 'loggedIn', network: 'online', retryTimes: 0 });
		answerOld([{ type: 'LOGOUT' }]); // the old GET answers late
		await oldPoll;
		expect(client.state.status).toBe('loggedIn');
		expect(onMessages).not.toHaveBeenCalledWith([{ type: 'LOGOUT' }]);
	});

	it('lets a late error of the old logout leave the new session alone', async () => {
		const client = new KgsClient({ status: 'loggedIn', network: 'online', retryTimes: 0 });
		let failLogout: (err: unknown) => void = () => {};
		const send = vi
			.spyOn(client, '_sendMessage')
			.mockImplementationOnce(() => new Promise((_, reject) => (failLogout = reject)))
			.mockResolvedValue(undefined);
		vi.spyOn(client, 'poll').mockResolvedValue(undefined);
		const logout = client.logout().catch(() => {});
		await client.login('andy1975', 'secret');
		client.setState({ status: 'loggedIn', network: 'online', retryTimes: 0 });
		failLogout({ type: 'noClient' }); // the 403 to the logout, after the new login
		await logout;
		expect(send).toHaveBeenCalledTimes(2);
		expect(client.state.status).toBe('loggedIn');
	});

	it('keeps trying while logged in, also after many failures', async () => {
		const client = new KgsClient({ status: 'loggedIn', network: 'online', retryTimes: 0 });
		const receive = vi
			.spyOn(client, '_receiveMessages')
			.mockRejectedValue({ type: 'networkError' });
		await client.poll();
		await vi.advanceTimersByTimeAsync(10 * 60_000);
		expect(receive.mock.calls.length).toBeGreaterThan(15);
		expect(client.state).toMatchObject({ status: 'loggedIn', network: 'error' });
		// A POST that gets through does not say the boards are live again.
		vi.spyOn(client, '_sendMessage').mockResolvedValue(undefined);
		await client.sendMessage({ type: 'CHAT', channelId: 1, text: 'hi' });
		expect(client.state.network).toBe('error');
		// Only an answer to the poll does.
		receive.mockResolvedValue([]);
		await vi.advanceTimersByTimeAsync(60_000);
		expect(client.state).toMatchObject({ network: 'online', retryTimes: 0 });
	}, 20_000); // ten minutes of retries on fake timers: slow on a busy CI machine

	it('takes an answer that is not JSON as a broken connection', async () => {
		class HtmlXhr {
			status = 0;
			readyState = 0;
			responseText = '<html>Bad Gateway</html>';
			timeout = 0;
			onreadystatechange: (() => void) | null = null;
			addEventListener() {}
			open() {}
			setRequestHeader() {}
			send() {
				this.status = 200;
				this.readyState = 4;
				this.onreadystatechange?.();
			}
		}
		vi.stubGlobal('XMLHttpRequest', HtmlXhr);
		const client = new KgsClient({ status: 'loggedIn', network: 'online', retryTimes: 0 });
		await expect(client._receiveMessages()).rejects.toMatchObject({ type: 'networkError' });
		vi.unstubAllGlobals();
	});
});

// Requests one after the other (28.11.2026: an UNJOIN_REQUEST overtook the
// profile change for that channel, KGS ended the session).
describe('KgsClient.sendMessage', () => {
	function hold(client: KgsClient) {
		const sent: Array<string> = [];
		const answers: Array<{ ok: () => void; fail: (err: unknown) => void }> = [];
		vi.spyOn(client, '_sendMessage').mockImplementation(
			(msg) =>
				new Promise((ok, fail) => {
					sent.push(msg.type);
					answers.push({ ok: () => ok(undefined), fail });
				})
		);
		return { sent, answers };
	}

	it('sends the next request only when KGS answered the one before', async () => {
		const client = new KgsClient({ status: 'loggedIn', network: 'online', retryTimes: 0 });
		const { sent, answers } = hold(client);
		const change = client.sendMessage({ type: 'DETAILS_CHANGE', channelId: 7 });
		const leave = client.sendMessage({ type: 'UNJOIN_REQUEST', channelId: 7 });
		// The first goes at once, the second waits.
		expect(sent).toEqual(['DETAILS_CHANGE']);
		answers[0].ok();
		await change;
		await vi.waitFor(() => expect(sent).toEqual(['DETAILS_CHANGE', 'UNJOIN_REQUEST']));
		answers[1].ok();
		await leave;
	});

	it('goes on after a request that failed', async () => {
		const client = new KgsClient({ status: 'loggedIn', network: 'online', retryTimes: 0 });
		const { sent, answers } = hold(client);
		const chat = client.sendMessage({ type: 'CHAT', channelId: 1, text: 'hi' });
		const move = client.sendMessage({ type: 'GAME_MOVE', channelId: 2 });
		answers[0].fail({ type: 'networkError' });
		await chat.catch(() => {});
		await vi.waitFor(() => expect(sent).toEqual(['CHAT', 'GAME_MOVE']));
		answers[1].ok();
		await move;
	});

	it('never sends what an old session still had queued into a new one', async () => {
		const client = new KgsClient({ status: 'loggedIn', network: 'online', retryTimes: 0 });
		const { sent, answers } = hold(client);
		vi.spyOn(client, 'poll').mockResolvedValue(undefined);
		void client.sendMessage({ type: 'CHAT', channelId: 1, text: 'eins' });
		const old = client.sendMessage({ type: 'GAME_MOVE', channelId: 2 }); // queued
		const login = client.login('andy1975', 'secret');
		// The login does not wait for the old session's requests.
		await vi.waitFor(() => expect(sent).toEqual(['CHAT', 'LOGIN']));
		answers[1].ok();
		await login;
		answers[0].ok();
		await old;
		expect(sent).toEqual(['CHAT', 'LOGIN']);
	});

	it('drops what was queued when KGS ends the session', async () => {
		// 30.11.2026: after each LOGOUT up to 14 queued joins still went out
		// and met HTTP 404.
		const client = new KgsClient({ status: 'loggedIn', network: 'online', retryTimes: 0 });
		const { sent, answers } = hold(client);
		void client.sendMessage({ type: 'JOIN_REQUEST', channelId: 1 });
		const queued = client.sendMessage({ type: 'JOIN_REQUEST', channelId: 2 });
		vi.spyOn(client, '_receiveMessages').mockResolvedValue([
			{ type: 'LOGOUT', text: 'Internal error' }
		]);
		await client.poll();
		answers[0].ok();
		await queued;
		expect(sent).toEqual(['JOIN_REQUEST']);
		expect(client.state.status).toBe('loggedOut');
	});

	it('asks again right before a queued request goes out (review 01.12.2026)', async () => {
		const client = new KgsClient({ status: 'loggedIn', network: 'online', retryTimes: 0 });
		const { sent, answers } = hold(client);
		const closed = new Set<number>();
		client.sendCheck = (msg) => !closed.has(msg.channelId as number);
		void client.sendMessage({ type: 'CHAT', channelId: 1, text: 'hi' });
		const join = client.sendMessage({ type: 'JOIN_REQUEST', channelId: 2 }); // queued
		// While it waits, KGS closes channel 2.
		closed.add(2);
		answers[0].ok();
		await join;
		expect(sent).toEqual(['CHAT']);
	});
});
