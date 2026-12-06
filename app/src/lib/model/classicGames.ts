// Classic games under Nachspielen (user, 06.12.2026): famous games of the
// Edo period (no copyright on 17th-19th century games) and the AlphaGo games
// (2015-2017, played in public; the AlphaGo Zero game published by DeepMind).
// Moves only - comments of the collection removed - bundled in public/tv/
// klassiker/ (works offline, no request to anyone else). Source and the
// original file of each game: public/tv/klassiker/NOTICE.txt.
import type { MessageKey } from '#lib/i18n/index.svelte.ts';

export type ClassicGroup = 'alphago' | 'history';

export type ClassicGame = {
	id: string; // file name without .sgf
	group: ClassicGroup;
	black: string;
	white: string;
	year: number;
	// What the game is known for; `game` fills {game} in the text.
	about: MessageKey;
	game?: number;
	// A famous move: a button opens the game there.
	moment?: number;
};

export const CLASSIC_GAMES: ReadonlyArray<ClassicGame> = [
	{
		id: 'alphago-fanhui-2015',
		group: 'alphago',
		black: 'Fan Hui',
		white: 'AlphaGo',
		year: 2015,
		about: 'replay.classics.aboutFanHui'
	},
	...[1, 2, 3, 4, 5].map((game): ClassicGame => ({
		id: `alphago-leesedol-2016-${game}`,
		group: 'alphago',
		black: game % 2 === 0 ? 'AlphaGo' : 'Lee Sedol',
		white: game % 2 === 0 ? 'Lee Sedol' : 'AlphaGo',
		year: 2016,
		about: 'replay.classics.aboutLeeSedol',
		game,
		moment: game === 2 ? 37 : game === 4 ? 78 : undefined
	})),
	...[1, 2, 3].map((game): ClassicGame => ({
		id: `alphago-kejie-2017-${game}`,
		group: 'alphago',
		black: game === 1 ? 'Ke Jie' : 'AlphaGo',
		white: game === 1 ? 'AlphaGo' : 'Ke Jie',
		year: 2017,
		about: 'replay.classics.aboutKeJie',
		game
	})),
	{
		id: 'alphago-zero-master-2017',
		group: 'alphago',
		black: 'AlphaGo Master',
		white: 'AlphaGo Zero',
		year: 2017,
		about: 'replay.classics.aboutZero'
	},
	{
		id: 'dosaku-chitetsu-1682',
		group: 'history',
		black: 'Yasui Chitetsu',
		white: 'Honinbo Dosaku',
		year: 1682,
		about: 'replay.classics.aboutCastle'
	},
	{
		id: 'dosaku-jiseibo-1682',
		group: 'history',
		black: 'Sendai Jiseibo',
		white: 'Honinbo Dosaku',
		year: 1682,
		about: 'replay.classics.aboutHikaru'
	},
	{
		id: 'jowa-intetsu-1835',
		group: 'history',
		black: 'Akaboshi Intetsu',
		white: 'Honinbo Jowa',
		year: 1835,
		about: 'replay.classics.aboutBlood'
	},
	{
		id: 'shusaku-gennan-1846',
		group: 'history',
		black: 'Shusaku',
		white: 'Gennan Inseki',
		year: 1846,
		about: 'replay.classics.aboutEars',
		moment: 127
	},
	{
		id: 'shusaku-sanchi-1849',
		group: 'history',
		black: 'Honinbo Shusaku',
		white: 'Yasui Sanchi',
		year: 1849,
		about: 'replay.classics.aboutCastle'
	},
	{
		id: 'shusaku-ota-1853',
		group: 'history',
		black: 'Ota Yuzo',
		white: 'Honinbo Shusaku',
		year: 1853,
		about: 'replay.classics.aboutOta'
	}
];

export function classicGameUrl(game: ClassicGame, basePath: string): string {
	return `${basePath}/tv/klassiker/${game.id}.sgf`;
}

export function classicGamesOf(group: ClassicGroup): Array<ClassicGame> {
	return CLASSIC_GAMES.filter((game) => game.group === group);
}
