<script lang="ts">
	// A finished game from a user's archive: players, result, date, type, and
	// the form to load it into one of your rooms (KGS opens it there as a
	// review). When KGS reports the new review, it is joined and the user
	// details close - or, with "In GoTV nachspielen", it opens on Nachspielen.
	// `resume`: our own unfinished game; loading it lets it go on (KGS opens
	// it in the room, AppActions.onLoadedGameJoined shows it on Spielen).
	// Two ways for a finished game (user, 06.12.2026): "Mit KataGo analysieren"
	// (your own analysis; in the desktop apps straight from KGS's public SGF
	// archive, no KGS room needed) and "Auf KGS besprechen" (a review with
	// chat). An unfinished game never gets KataGo: it can still be resumed.
	import { untrack } from 'svelte';
	import type { GameChannel, GameSummary, Room, SaveStatus } from '#lib/model/types.ts';
	import { formatLocaleDateTime } from '#lib/util/date.ts';
	import { formatGameTypeDe, formatScoreDe } from '#lib/ui/game/gameText.ts';
	import { getKgsSgfUrl } from '#lib/model/game/tree.ts';
	import { TAG_MAX_LENGTH } from '#lib/model/tags.ts';
	import Spinner from '#lib/ui/Spinner.svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { hasFinalScore } from '#lib/model/game/fairPlay.ts';
	import { localSgfUrl } from '#lib/model/myGames.ts';
	import { isDesktop } from '#lib/config.ts';
	import StudyMaterialButton from './StudyMaterialButton.svelte';
	import { canPick } from '#lib/ui/training/archiveImport.ts';

	let {
		activeConversationId,
		game,
		onCloseUserDetail,
		onJoinGame,
		onLoadGame,
		onLeaveGame,
		reviewGameId,
		rooms = [],
		resume = false,
		loadFailed = false,
		loadFailedReason = null,
		onOpenReplay,
		onAnalyze,
		onArchiveReviewOpened,
		me = null,
		tag = '',
		tagStatus,
		onTag
	}: {
		activeConversationId: number | null | undefined;
		game: GameSummary;
		onCloseUserDetail: () => void;
		onJoinGame: (gameId: number | string) => void;
		onLoadGame: (
			timestamp: string,
			channelId: number,
			privateGame: boolean,
			score?: GameSummary['score'] | null
		) => void;
		onLeaveGame: (game: GameChannel | number) => void;
		reviewGameId: number | null | undefined;
		rooms?: Array<Room>;
		resume?: boolean;
		loadFailed?: boolean;
		loadFailedReason?: 'cantPlayTwice' | 'busy' | null;
		// The review this dialog opened: its archive result goes with it.
		onArchiveReviewOpened?: (
			gameId: number,
			timestamp: string,
			players: { white?: string; black?: string }
		) => void;
		// The logged-in user: an own unfinished game is resumed, not reviewed.
		me?: string | null;
		onOpenReplay?: (gameId: number) => void;
		// Opens an SGF address on Nachspielen (the desktop apps' /kgs-sgf/).
		onAnalyze?: (url: string) => void;
		// "Spiel kommentieren": our comment on this game (KGS tag).
		tag?: string;
		// Whether our last comment reached KGS (AppState.saveStatus).
		tagStatus?: SaveStatus;
		onTag?: (game: GameSummary, text: string) => void;
	} = $props();

	// Our comment, as typed; it follows the stored one when that arrives.
	let tagText = $derived(tag);
	// The status is shown for a comment sent from this dialog only.
	let tagSent = $state(false);

	const formId = $props.id();

	let privateGame = $state(untrack(() => !resume));
	let showSpinner = $state(false);
	// What the loaded review is for: KGS's review ("Partie laden") or GoTV's
	// Nachspielen ("In GoTV nachspielen").
	let target: 'kgs' | 'replay' = 'kgs';
	// The room open in the chat, else the first room you are in. (The old app
	// also took an open private conversation here, which KGS cannot load into.)
	let targetRoom: number | null | undefined = $state(
		untrack(() =>
			rooms.some((room) => room.id === activeConversationId)
				? activeConversationId
				: rooms.length
					? rooms[0].id
					: null
		)
	);
	// The review loaded when this opened; a different one is "ours".
	const initialReviewGameId = untrack(() => reviewGameId);

	$effect(() => {
		if (reviewGameId && reviewGameId !== initialReviewGameId) {
			untrack(() => {
				onArchiveReviewOpened?.(reviewGameId, game.timestamp, {
					white: game.players.white?.name,
					black: game.players.black?.name
				});
				if (target === 'replay' && onOpenReplay) {
					onCloseUserDetail();
					onOpenReplay(reviewGameId);
					return;
				}
				// Leave the game that was being reviewed before.
				if (initialReviewGameId) onLeaveGame(initialReviewGameId);
				onJoinGame(reviewGameId);
				onCloseUserDetail();
			});
		}
	});

	// "Spiel auf Festplatte kopieren" (CGoban): the SGF from KGS's public
	// archive - only finished games that are not private are there.
	let sgfUrl = $derived.by(() => {
		if (!game.score || game.score === 'UNFINISHED' || game.private) return null;
		try {
			return getKgsSgfUrl(game);
		} catch {
			return null;
		}
	});

	// Finished: KataGo may look at it. Unfinished: it can still go on.
	let finished = $derived(hasFinalScore(game.score));
	// The desktop apps fetch public finished games from KGS's SGF archive
	// through their local server - no review channel at KGS needed.
	let analyzeUrl = $derived.by(() => {
		if (!finished || !sgfUrl || !isDesktop() || !onAnalyze) return null;
		try {
			return localSgfUrl(game);
		} catch {
			return null;
		}
	});
	let canAnalyze = $derived(finished && !resume && (!!analyzeUrl || !!onOpenReplay));
	// Our own unfinished game, also from the profile's archive: it goes on.
	let resuming = $derived(
		resume ||
			(!finished && !!me && (game.players.white?.name === me || game.players.black?.name === me))
	);

	function analyze() {
		if (analyzeUrl && onAnalyze) {
			onCloseUserDetail();
			onAnalyze(analyzeUrl);
			return;
		}
		load('replay');
	}

	// "Die Partie wird in {room} geladen.": the room name in bold.
	let loadsIn = $derived(t('chat.summary.loadsIn').split('{room}'));

	function load(to: 'kgs' | 'replay') {
		if (!targetRoom) return;
		target = to;
		showSpinner = true;
		// Only for GoTV: nobody else needs to see the review.
		onLoadGame(
			game.timestamp,
			targetRoom,
			to === 'replay' ? true : resuming ? false : privateGame,
			game.score
		);
	}
</script>

<div class="UserGameSummary">
	<dl>
		<dt>{t('chat.summary.white')}</dt>
		<dd>{game.players.white?.name}</dd>
		<dt>{t('chat.summary.black')}</dt>
		<dd>{game.players.black?.name}</dd>
		{#if game.score}
			<dt>{t('chat.summary.result')}</dt>
			<dd>{formatScoreDe(game.score)}</dd>
		{/if}
		<dt>{t('chat.summary.date')}</dt>
		<dd>{formatLocaleDateTime(game.timestamp)}</dd>
		<dt>{t('chat.summary.type')}</dt>
		<dd>{formatGameTypeDe(game.type)}</dd>
	</dl>

	{#if sgfUrl}
		<p class="download">
			<!-- eslint-disable svelte/no-navigation-without-resolve -- a file in KGS's archive, outside GoTV -->
			<a class="button" href={sgfUrl} target="_blank" rel="noopener noreferrer">
				{t('chat.summary.downloadSgf')}
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</p>
	{/if}
	{#if onTag}
		<form
			class="tag"
			onsubmit={(event) => {
				event.preventDefault();
				onTag(game, tagText);
				tagSent = true;
			}}
		>
			<label for="{formId}-tag">{t('chat.summary.tag')}</label>
			<div class="tag-row">
				<input
					id="{formId}-tag"
					type="text"
					maxlength={TAG_MAX_LENGTH}
					bind:value={tagText}
					oninput={() => (tagSent = false)}
				/>
				<button class="button" type="submit" disabled={tagSent && tagStatus === 'saving'}>
					{t('chat.summary.tagSave')}
				</button>
			</div>
			{#if tagSent && tagStatus === 'saving'}
				<p class="muted" role="status">{t('chat.summary.tagSaving')}</p>
			{:else if tagSent && tagStatus === 'saved'}
				<p class="muted" role="status">{t('chat.summary.tagSaved')}</p>
			{:else if tagSent && tagStatus === 'failed'}
				<p class="error" role="alert">{t('chat.summary.tagFailed')}</p>
			{/if}
		</form>
	{/if}
	{#if canAnalyze && !showSpinner && (analyzeUrl || targetRoom)}
		<div class="replay">
			<button class="button button-katago" type="button" onclick={analyze}>
				{t('chat.summary.analyze')}
			</button>
			<p class="muted">{t('chat.summary.analyzeHint')}</p>
			<!-- not for your own games: those have "Meine Partien auf KGS" (Codex review) -->
			{#if analyzeUrl && canPick(game, me)}
				<StudyMaterialButton {game} {onCloseUserDetail} />
			{/if}
		</div>
	{:else if !finished && !resuming}
		<p class="muted unfinished">{t('chat.summary.unfinishedHint')}</p>
	{/if}
	{#if !targetRoom}
		<p class="note"><strong>{t('chat.summary.joinRoomFirst')}</strong></p>
	{:else if showSpinner && loadFailed}
		<p class="note" role="alert">
			{t(
				loadFailedReason === 'cantPlayTwice'
					? 'chat.summary.cantPlayTwice'
					: loadFailedReason === 'busy'
						? 'chat.summary.loadBusy'
						: 'chat.summary.loadFailed'
			)}
		</p>
		<div>
			<button class="button" type="button" onclick={() => (showSpinner = false)}>
				{t('chat.summary.retry')}
			</button>
		</div>
	{:else if showSpinner}
		<Spinner label={t('chat.summary.loading')} />
	{:else}
		<form
			class="load"
			onsubmit={(event) => {
				event.preventDefault();
				load('kgs');
			}}
		>
			{#if resuming}
				<p>{t('chat.summary.resumeHint')}</p>
			{/if}
			{#if rooms.length > 1}
				<label class="room" for="{formId}-room">{t('chat.summary.loadInto')}</label>
				<select id="{formId}-room" name="rooms" bind:value={targetRoom}>
					{#each rooms as room (room.id)}
						<option value={room.id}>{room.name}</option>
					{/each}
				</select>
			{:else if rooms.length === 1}
				<p>{loadsIn[0]}<strong>{rooms[0].name}</strong>{loadsIn[1]}</p>
			{/if}
			{#if !resuming}
				<label class="check">
					<input type="checkbox" name="privateGame" bind:checked={privateGame} />
					<span>{t('chat.summary.private')}</span>
				</label>
			{/if}
			<div>
				<button class="button" class:button-primary={resuming || !canAnalyze} type="submit">
					{resuming ? t('chat.summary.resume') : t('chat.summary.load')}
				</button>
			</div>
		</form>
	{/if}
</div>

<style>
	.download {
		margin: 0 0 12px;
	}

	.tag {
		margin: 0 0 16px;
		padding-bottom: 16px;
		border-bottom: 1px solid var(--rule);
	}

	.tag label {
		display: block;
		margin-bottom: 6px;
	}

	.tag-row {
		display: flex;
		gap: 8px;
	}

	.tag-row input {
		flex: 1;
		min-width: 0;
	}

	.tag .muted,
	.tag .error {
		margin: 6px 0 0;
	}

	.tag .error {
		color: var(--danger, #b3261e);
	}

	dl {
		display: grid;
		grid-template-columns: max-content 1fr;
		gap: 6px 16px;
		margin: 8px 0 16px;
		padding-bottom: 16px;
		border-bottom: 1px solid var(--rule);
	}

	dt {
		color: var(--ink-soft);
	}

	dd {
		margin: 0;
		overflow-wrap: anywhere;
	}

	.load {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 10px;
	}

	.load p,
	.note {
		margin: 0;
	}

	.replay {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding-bottom: 10px;
		margin-bottom: 2px;
		border-bottom: 1px solid var(--rule);
		align-self: stretch;
		align-items: flex-start;
	}

	select {
		font: inherit;
		max-width: 100%;
		padding: 7px 10px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-s);
		background: var(--surface);
		color: var(--ink);
	}

	.check {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 32px;
	}

	.check input {
		width: 18px;
		height: 18px;
	}

	:global([data-design='oldschool']) .UserGameSummary select {
		padding: 2px 4px;
		border: 2px inset var(--bevel-face, #ece9e2);
		background: var(--surface-sunk);
	}
</style>
