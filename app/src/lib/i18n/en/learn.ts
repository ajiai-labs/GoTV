// Go lernen, see ../de/learn.ts.
import type { learn as german } from '../de/learn.ts';
import type { Translation } from '../types.ts';

export const learn: Translation<typeof german> = {
	'learn.title': 'Learn Go',
	'learn.pageTitle': 'Learn Go – GoTV',
	'learn.intro':
		'How does Go work? Place stones yourself – after every move you see what happens and why.',
	'learn.progress': '{done} of {total} done',
	'learn.start': 'Let’s go',
	'learn.continue': 'Go on learning',
	'learn.again': 'Start again',
	'learn.soon': 'coming later',
	'learn.chapterDone': 'done',
	'learn.chapter.1': 'Stones and liberties',
	'learn.chapter.2': 'Connecting and ko',
	'learn.chapter.3': 'Life and death',
	'learn.chapter.4': 'Territory and counting',
	'learn.chapter.5': 'Territory and influence',
	'learn.taskOf': '{number} of {total}',
	'learn.overview': 'Overview',
	'learn.boardLabel': 'Go board, {size} by {size}. {ask}',
	'learn.next': 'Next',
	'learn.retry': 'Try again',
	'learn.showMe': 'Show me',
	'learn.hint': 'Hint',
	'learn.showing': 'Watch …',
	'learn.shown': 'Your turn!',
	'learn.finished':
		'Chapter 1 done! You know what liberties are, and you can capture and save stones.',
	'learn.taskName': 'Task {number}: {ask}',
	'learn.taskDone': 'done',
	'learn.taskOpen': 'open',
	'learn.illegal.taken': 'There is a stone already. Pick a free point.',
	'learn.illegal.suicide': 'You may not play here: your stone would have no liberty.',
	'learn.illegal.ko': 'You may not take back here at once. Play somewhere else first.',
	'learn.why.placed':
		'That’s it! Stones go on the crossings of the lines, not into the squares. Then they stay where they are.',
	'learn.why.captured': {
		one: 'Captured! The white stone had no liberty left and comes off the board.',
		other:
			'Captured! The {count} white stones had no liberty left between them and come off the board.'
	},
	'learn.why.away': {
		one: 'Your stone has one liberty now.',
		other: 'Out of atari! Your two stones have {count} liberties together.'
	},
	'learn.why.stillFree': {
		one: 'White built on where there was room: one liberty now. Play on the last liberty before White does.',
		other:
			'White built its way out and has {count} liberties now. Play on the last liberty before White does.'
	},
	'learn.why.leftAlone': 'White played on your stone’s last liberty. It is captured.',
	'learn.why.leftInAtari':
		'Your stone was in atari, and White captured it. Give it more liberties.',
	'learn.why.notYet': 'That does not solve it yet. Have a look how it works.',
	'learn.show.stone': 'That is the stone itself. Find the free points right next to it.',
	'learn.show.diagonal': 'Diagonal does not count. Only straight: up, down, left and right.',
	'learn.show.far': 'That is too far away. A liberty is right next to the stone.',
	'learn.show.left': { one: 'One is still missing.', other: '{count} are still missing.' },
	'learn.show.allOf': { one: 'All found: one liberty.', other: 'All found: {count} liberties.' },
	'learn.1-1.ask': 'Place a black stone on the board.',
	'learn.1-1.intro':
		'Two people play: Black and White take turns placing one stone each. You are Black.',
	'learn.1-1.tip': 'Click where two lines cross.',
	'learn.1-2.ask': 'Show all liberties of the black stone.',
	'learn.1-2.intro':
		'Every stone needs air. The free points right next to it are called liberties.',
	'learn.1-2.tip': 'From the stone, go one step along each line.',
	'learn.1-2.end':
		'4 liberties in the middle, 3 at the edge, only 2 in the corner. The edge is a tight place!',
	'learn.1-3.ask': 'Capture the white stone.',
	'learn.1-3.intro': 'A stone without any liberty left is captured and comes off the board.',
	'learn.1-3.tip': 'Where does the white stone still have air?',
	'learn.1-4.ask': 'Capture the two white stones.',
	'learn.1-4.intro': 'Stones next to each other belong together. They share their liberties.',
	'learn.1-4.tip': 'The two have only one liberty left between them.',
	'learn.1-5.ask': 'Save your stone: give it 3 liberties.',
	'learn.1-5.intro':
		'A stone with only one liberty left is in atari. It can be captured with the next move.',
	'learn.1-5.tip': 'Play on its last liberty. Then the two stones belong together.',
	'learn.1-6.ask': 'Both are in atari, and it is your move. Capture the white stone!',
	'learn.1-6.intro':
		'Capturing often saves as well: where the white stone was, your stone has room again.',
	'learn.1-6.tip': 'Find the last liberty of the stone between your stones.',
	'learn.1-6.ran':
		'Your stone is out of atari, but now White has saved its own as well. Capturing does both at once.'
};
