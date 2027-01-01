import { v4 as uuidV4 } from 'uuid';
import { computeGameNodeStates, validateRuleSet, getGameLine } from './tree';
import { commentLines, readComment } from './comment';
import { parseUser } from '../user';
import type {
	GameChannel,
	GameRules,
	GameSummary,
	GameTree,
	SgfEvent,
	SgfProp,
	SgfLoc,
	GameRuleSet,
	ConversationMessage
} from '../types';
import { GameNode } from '../types';
export function parseGameSummary(values: Record<string, any>): GameSummary {
	const rules: GameRules = {
		size: values.size,
		komi: values.komi
	};
	// Time rules, where KGS sends them in the summary (the profile statistics
	// sort by pace; review 01.12.2026 - whether KGS sends them is unchecked).
	const flat = parseFlatRules(values);
	if (flat?.timeSystem) {
		rules.timeSystem = flat.timeSystem;
		for (const key of RULE_NUMBERS) {
			if (typeof flat[key] === 'number') rules[key] = flat[key];
		}
	}

	if (values.handicap) {
		rules.handicap = values.handicap;
	}

	const summary: GameSummary = {
		type: values.gameType,
		timestamp: values.timestamp,
		rules: rules,
		players: values.players
	};

	// 0 is a result too (jigo) - dropping it made a finished archive game
	// count as running (Codex, 05.12.2026).
	if (values.score !== undefined && values.score !== null && values.score !== '') {
		summary.score = values.score;
	}

	if (values.revision) {
		summary.revision = values.revision;
	}

	if (values.tag) {
		summary.tag = values.tag;
	}

	if (values.private) {
		summary.private = values.private;
	}

	if (values.inPlay) {
		summary.inPlay = values.inPlay;
	}

	return summary;
}

const TIME_SYSTEMS = ['none', 'absolute', 'byo_yomi', 'canadian'];
const RULE_NUMBERS = ['mainTime', 'byoYomiTime', 'byoYomiPeriods', 'byoYomiStones'] as const;

// The rules of a game channel from a game list entry: KGS sends them as
// fields of the channel itself (dataTypes "Game channel": "the fields for
// the rules of the game are present") - size, komi, handicap, the rule set
// as text and, if sent, the time system. Komi 0 counts (it used to drop
// the board size and handicap with it); missing fields stay out.
export function parseFlatRules(values: Record<string, any>): Partial<GameRules> | null {
	if (typeof values.size !== 'number') return null;
	const rules: Partial<GameRules> = { size: values.size };
	if (typeof values.komi === 'number') rules.komi = values.komi;
	if (typeof values.handicap === 'number' && values.handicap > 0) rules.handicap = values.handicap;
	if (typeof values.rules === 'string') {
		const ruleset = validateRuleSet(values.rules);
		if (ruleset) rules.rules = ruleset;
	}
	if (TIME_SYSTEMS.includes(values.timeSystem)) rules.timeSystem = values.timeSystem;
	for (const key of RULE_NUMBERS) {
		if (typeof values[key] === 'number') rules[key] = values[key];
	}
	return rules;
}

function parseGameComments(
	node: GameNode,
	commentDate?: Date | null | undefined
): Array<ConversationMessage> {
	const msgs = [];

	for (const prop of node.props) {
		if (prop.name !== 'COMMENT') {
			continue;
		}

		const text = prop.text;

		if (!text) {
			continue;
		}

		const lines = text.split(/[\r\n]+/m);
		const lineMsgs: Array<ConversationMessage> = [];

		for (const line of lines) {
			const match = line.match(/([a-zA-Z0-9]{1,10})[0-9\s[\]dpk?-]*?:(.+)/);
			const username = match && match[1];
			const body = match && match[2];

			if (!username || !body) {
				break;
			}

			lineMsgs.push({
				id: uuidV4(),
				sender: username,
				body: body.trim(),
				date: commentDate
			});
		}

		if (lineMsgs.length) {
			msgs.push(...lineMsgs);
		}
	}

	return msgs;
}

// The boards after a changed node, in every line that goes through it:
// computeGameNodeStates follows the first children only, the other variations
// would keep the board from before (report of 14.12.2026).
function refreshStates(tree: GameTree, nodeId: number) {
	tree.computedState = computeGameNodeStates(tree, nodeId);
	const open = [nodeId];
	for (let id = open.pop(); id !== undefined; id = open.pop()) {
		for (const [index, child] of tree.nodes[id].children.entries()) {
			if (index > 0) tree.computedState = computeGameNodeStates(tree, child);
			open.push(child);
		}
	}
}

function addPropsToNode(
	tree: GameTree,
	nodeId: number,
	props: Array<SgfProp>,
	commentDate?: Date | null | undefined
) {
	const node = tree.nodes[nodeId];
	const known = commentLines(node);
	const chatAgain = props.some(
		(prop) =>
			prop.name === 'COMMENT' &&
			typeof prop.text === 'string' &&
			readComment(known, prop.text).whole
	);
	const kept = (node?.props ?? []).filter((prop) => !chatAgain || prop.name !== 'COMMENT');
	const newProps = [...kept, ...props];
	const newNode = new GameNode(newProps, node ? node.children : [], node ? node.parent : null);
	tree.nodes = { ...tree.nodes, [nodeId]: newNode };
	refreshStates(tree, nodeId);
	tree.messages = { ...tree.messages, [nodeId]: parseGameComments(newNode, commentDate) };
}

function addNodeChild(tree: GameTree, nodeId: number, childNodeId: number, pos: number) {
	const node = tree.nodes[nodeId];
	const newChildren = node ? [...node.children] : [];

	if (newChildren.indexOf(childNodeId) === -1) {
		newChildren.splice(pos, 0, childNodeId);
	}

	tree.nodes = {
		...tree.nodes,
		[nodeId]: new GameNode(node ? node.props : [], newChildren, node ? node.parent : null),
		[childNodeId]: new GameNode([], [], nodeId)
	};
}

function locsEqual(loc1: SgfLoc | null | undefined, loc2: SgfLoc | null | undefined) {
	if (!loc1 || !loc2) {
		return loc1 === loc2;
	}

	if (loc1 === 'PASS') {
		return loc1 === loc2;
	} else if (loc2 !== 'PASS') {
		return loc1.x === loc2.x && loc1.y === loc2.y;
	} else {
		return false;
	}
}

// The same property of a node: by name and point. Without a point by colour
// (the time left of black and of white are two).
function propMatches(prop1: SgfProp, prop2: SgfProp) {
	if (prop1.name !== prop2.name || !locsEqual(prop1.loc, prop2.loc)) return false;
	return !!prop1.loc || !prop1.color || !prop2.color || prop1.color === prop2.color;
}

function removePropsFromNode(tree: GameTree, nodeId: number, props: Array<SgfProp>) {
	const node = tree.nodes[nodeId];
	const newProps = node.props.filter((nprop) => !props.find((prop) => propMatches(prop, nprop)));
	const newNode = new GameNode(newProps, node.children, node.parent);
	tree.nodes = { ...tree.nodes, [nodeId]: newNode };
	refreshStates(tree, nodeId);
}

function replaceNodeProp(tree: GameTree, nodeId: number, prop: SgfProp) {
	const node = tree.nodes[nodeId];
	const newProps = node.props.map((nprop) => (propMatches(prop, nprop) ? prop : nprop));
	const newNode = new GameNode(newProps, node.children, node.parent);
	tree.nodes = { ...tree.nodes, [nodeId]: newNode };
	refreshStates(tree, nodeId);
}

function parseSgfEvents(prevTree: GameTree | null | undefined, events: Array<SgfEvent>) {
	let tree: GameTree | null | undefined = prevTree ? { ...prevTree } : null;

	for (const event of events) {
		if (!tree) {
			tree = {
				nodes: {},
				computedState: {},
				messages: {},
				rootNode: event.nodeId,
				activeNode: event.nodeId,
				currentNode: event.nodeId,
				currentLine: [event.nodeId]
			};
		}

		if (event.type === 'PROP_ADDED') {
			addPropsToNode(tree, event.nodeId, [event.prop]);
		} else if (event.type === 'PROP_REMOVED') {
			removePropsFromNode(tree, event.nodeId, [event.prop]);
		} else if (event.type === 'PROP_CHANGED') {
			const prop = event.prop;

			if (prop.name === 'COMMENT') {
				// Special case for game chats
				addPropsToNode(tree, event.nodeId, [event.prop], new Date());
			} else {
				replaceNodeProp(tree, event.nodeId, event.prop);
			}
		} else if (event.type === 'CHILDREN_REORDERED') {
			const node = tree.nodes[event.nodeId];
			const newNode = new GameNode(node.props, event.children, node.parent);
			tree.nodes = { ...tree.nodes, [event.nodeId]: newNode };
			tree.currentLine = getGameLine(tree, tree.currentNode);
		} else if (event.type === 'CHILD_ADDED') {
			addNodeChild(tree, event.nodeId, event.childNodeId, event.position || 0);
			tree.currentLine = getGameLine(tree, tree.currentNode);
		} else if (event.type === 'PROP_GROUP_ADDED') {
			addPropsToNode(tree, event.nodeId, event.props);
		} else if (event.type === 'PROP_GROUP_REMOVED') {
			removePropsFromNode(tree, event.nodeId, event.props);
		} else if (event.type === 'ACTIVATED') {
			if (tree.currentNode === tree.activeNode) {
				tree.currentNode = event.nodeId;
				// A jump into another variation (review): the line shown follows.
				if (tree.nodes[event.nodeId] && !tree.currentLine.includes(event.nodeId)) {
					tree.currentLine = getGameLine(tree, event.nodeId);
				}
			}

			tree.activeNode = event.nodeId;
			tree.computedState = computeGameNodeStates(tree, tree.activeNode);
		} else {
			// Unsupported event type (e.g. live streaming) - ignore
		}
	}

	return tree;
}

function parseGameRulesFromTree(tree: GameTree): GameRules | null | undefined {
	const rootNode = tree.nodes[tree.rootNode];

	if (!rootNode) {
		return null;
	}

	const rulesProp: Record<string, any> | null | undefined = rootNode.props.find(
		(p) => p.name === 'RULES'
	);

	if (!rulesProp) {
		return null;
	}

	const size = typeof rulesProp.size === 'number' ? rulesProp.size : 19;
	const komi = typeof rulesProp.komi === 'number' ? rulesProp.komi : 6.5;
	const ruleset: GameRuleSet | null | undefined =
		typeof rulesProp.rules !== 'undefined' ? validateRuleSet(rulesProp.rules) : null;
	const rules: GameRules = {
		size,
		komi
	};

	if (ruleset) {
		rules.rules = ruleset;
	}

	if (typeof rulesProp.handicap === 'number') {
		rules.handicap = rulesProp.handicap;
	}

	if (
		rulesProp.timeSystem === 'none' ||
		rulesProp.timeSystem === 'absolute' ||
		rulesProp.timeSystem === 'byo_yomi' ||
		rulesProp.timeSystem === 'canadian'
	) {
		rules.timeSystem = rulesProp.timeSystem;
	}

	if (typeof rulesProp.mainTime === 'number') {
		rules.mainTime = rulesProp.mainTime;
	}

	if (typeof rulesProp.byoYomiTime === 'number') {
		rules.byoYomiTime = rulesProp.byoYomiTime;
	}

	if (typeof rulesProp.byoYomiPeriods === 'number') {
		rules.byoYomiPeriods = rulesProp.byoYomiPeriods;
	}

	if (typeof rulesProp.byoYomiStones === 'number') {
		rules.byoYomiStones = rulesProp.byoYomiStones;
	}

	return rules;
}

// Props we store as-is without parsing
const GAME_CHAN_PROPS = [
	'initialProposal',
	'rules',
	'moveNum',
	'roomId',
	'observers',
	'name',
	'score',
	'private',
	'global',
	'over',
	'adjourned',
	'subscribers',
	'event',
	'uploaded',
	'audio',
	'paused',
	'named',
	'saved',
	'actions',
	'clocks',
	'whiteDoneSent',
	'blackDoneSent',
	'whiteScore',
	'blackScore',
	'doneId'
];
const gameTimes: Record<number, true> = {};

function getUniqueGameTime() {
	let time = Date.now();

	while (gameTimes[time]) {
		time++;
	}

	gameTimes[time] = true;
	return time;
}

export function parseGameChannel(
	chan: GameChannel | null | undefined,
	values: Record<string, any>
): GameChannel {
	const newChan: Record<string, any> = chan
		? { ...chan }
		: {
				time: getUniqueGameTime()
			};

	if (values.channelId) {
		newChan.id = values.channelId;
	}

	if (values.gameType) {
		newChan.type = values.gameType;
	}

	if (values.gameSummary) {
		newChan.summary = parseGameSummary(values.gameSummary);
	}

	if (values.players) {
		newChan.players = {};

		for (const role of Object.keys(values.players)) {
			newChan.players[role] = parseUser(null, values.players[role]);
		}
	}

	const flatRules = parseFlatRules(values);
	if (flatRules) {
		newChan.rules = newChan.rules ? { ...newChan.rules, ...flatRules } : flatRules;
	}

	if (values.users) {
		// Each name once (a doubled name breaks keyed lists).
		newChan.users = [...new Set(values.users.map((u: { name: string }) => u.name))];
	}

	if (values.sgfEvents) {
		const prevTree = values.type === 'GAME_JOIN' && values.sgfEvents.length ? null : newChan.tree;
		newChan.tree = parseSgfEvents(prevTree, values.sgfEvents);

		if (newChan.tree) {
			delete newChan.tree.pendingMove;
		}
		// The board moved on: an earlier failed move is past.
		delete newChan.moveFailed;

		delete newChan.undoRequest;

		if (newChan.tree) {
			const treeRules = parseGameRulesFromTree(newChan.tree);

			if (treeRules) {
				newChan.rules = { ...treeRules, ...newChan.rules };
			}
		}
	}

	for (const key of GAME_CHAN_PROPS) {
		// A game list entry names its rule set in "rules" (a string, read
		// above); only a rules object replaces the rules.
		if (key === 'rules' && (typeof values.rules !== 'object' || !values.rules)) continue;
		if (key in values) {
			newChan[key] = values[key];
		}
	}

	// Built field by field from KGS data, like the old Flow code.
	return newChan as GameChannel;
}
