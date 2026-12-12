import type { AppState, KgsMessage, ChannelMembership, Index, Conversation } from './types';
export function handleChannelMessage(prevState: AppState, msg: KgsMessage): AppState {
	if (msg.type === 'JOIN_COMPLETE' && msg.channelId && prevState.channelMembership[msg.channelId]) {
		const chanMem: ChannelMembership = { ...prevState.channelMembership };
		chanMem[msg.channelId] = { ...chanMem[msg.channelId], complete: true };
		return { ...prevState, channelMembership: chanMem };
	} else if ((msg.type === 'UNJOIN' || msg.type === 'CLOSE') && msg.channelId) {
		const chanMem: ChannelMembership = { ...prevState.channelMembership };
		delete chanMem[msg.channelId];
		const nextState = { ...prevState, channelMembership: chanMem };
		// The archive's result belongs to this review only: KGS may give the
		// number to another game later (Codex, 06.12.2026).
		if (prevState.archiveResults?.[msg.channelId] !== undefined) {
			const archiveResults = { ...prevState.archiveResults };
			delete archiveResults[msg.channelId];
			nextState.archiveResults = archiveResults;
		}
		if (prevState.loadedGames?.[msg.channelId]) {
			const loadedGames = { ...prevState.loadedGames };
			delete loadedGames[msg.channelId];
			nextState.loadedGames = loadedGames;
		}

		if (prevState.activeConversationId === msg.channelId) {
			nextState.activeConversationId = null;
		}

		if (msg.channelId && prevState.conversationsById[msg.channelId]) {
			const conversationsById: Index<Conversation> = { ...prevState.conversationsById };
			delete conversationsById[msg.channelId];
			nextState.conversationsById = conversationsById;
		}

		return nextState;
	}

	return prevState;
}
