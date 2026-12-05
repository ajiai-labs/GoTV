// A private chat with a name KGS does not know: the chat says so (DeepSeek
// review, 05.12.2026) instead of a dead input line.
import { describe, expect, it } from 'vitest';
import { getInitialState, handleMessage } from './index';
import { tempId } from './tempId';

describe('CONVO_NO_SUCH_USER', () => {
	it('marks the pending chat with that callback key as "user not found"', () => {
		const channelId = tempId();
		const callbackKey = tempId();
		let state = handleMessage(getInitialState(), {
			type: 'CONVO_JOIN',
			user: { name: 'Tippfehler' },
			channelId,
			callbackKey,
			joinNow: true
		});
		expect(state.conversationsById[channelId].status).toBe('pending');
		state = handleMessage(state, { type: 'CONVO_NO_SUCH_USER', callbackKey });
		expect(state.conversationsById[channelId].status).toBe('userNotFound');
	});

	it('leaves other chats alone', () => {
		const channelId = tempId();
		const state = handleMessage(getInitialState(), {
			type: 'CONVO_JOIN',
			user: { name: 'anna' },
			channelId,
			callbackKey: tempId(),
			joinNow: true
		});
		const next = handleMessage(state, { type: 'CONVO_NO_SUCH_USER', callbackKey: 999 });
		expect(next).toBe(state);
	});
});
