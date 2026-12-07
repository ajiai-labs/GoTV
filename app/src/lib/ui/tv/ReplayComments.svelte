<script lang="ts">
	// The comment at the shown move and the whole game chat to fold open
	// ("Partiechat (N)", user 06.12.2026) - a click on a line jumps there.
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { ChatLogEntry } from './replayView.ts';

	let {
		comment,
		chatLog,
		showChatLog,
		currentNode,
		onJump
	}: {
		// The comment to show (null: none, or hidden while practising).
		comment: string | null;
		chatLog: Array<ChatLogEntry>;
		showChatLog: boolean;
		currentNode: number;
		onJump: (nodeId: number) => unknown;
	} = $props();
</script>

{#if comment}
	<div class="comment">
		<div class="comment-title">{t('replay.view.comment')}</div>
		<div class="comment-text">{comment}</div>
	</div>
{/if}
{#if showChatLog}
	<details class="chat-log">
		<summary>{t('replay.view.chatLog', { count: chatLog.length })}</summary>
		<ol>
			{#each chatLog as entry (entry.nodeId)}
				<li class:current={entry.nodeId === currentNode}>
					<button type="button" class="link" onclick={() => onJump(entry.nodeId)}>
						{t('replay.view.chatMove', { move: entry.move })}
					</button>
					<span class="chat-text">{entry.text}</span>
				</li>
			{/each}
		</ol>
	</details>
{/if}

<style>
	.comment {
		padding: 10px 12px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-s);
		background: var(--surface);
	}

	.comment-title {
		font-weight: 650;
		margin-bottom: 4px;
	}

	.comment-text {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		max-height: 16em;
		overflow-y: auto;
	}

	.chat-log {
		padding: 8px 12px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-s);
		background: var(--surface);
	}

	.chat-log summary {
		cursor: pointer;
		font-weight: 650;
	}

	.chat-log ol {
		margin: 8px 0 0;
		padding: 0;
		list-style: none;
		max-height: 18em;
		overflow-y: auto;
	}

	.chat-log li {
		display: flex;
		gap: 8px;
		padding: 2px 0;
	}

	.chat-log li.current {
		font-weight: 650;
	}

	.chat-log .chat-text {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.link {
		padding: 0;
		border: none;
		background: none;
		color: var(--accent);
		text-decoration: underline;
		cursor: pointer;
	}

	:global([data-design='oldschool']) .comment {
		border: 2px inset var(--bevel-face, #ece9e2);
		border-radius: 0;
		background: var(--paper, #ffffff);
	}
</style>
