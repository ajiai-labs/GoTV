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
	'learn.chapter.1': 'Stones and liberties',
	'learn.chapter.2': 'Connecting and ko',
	'learn.chapter.3': 'Life and death',
	'learn.chapter.4': 'Territory and counting',
	'learn.chapter.5': 'Territory and influence',
	'learn.chapter.6': 'On your own',
	'learn.taskOf': '{number} of {total}',
	'learn.overview': 'Overview',
	'learn.prev': 'Back',
	'learn.forward': 'On',
	'learn.prevTask': 'Previous task',
	'learn.nextTask': 'Next task',
	'learn.steps': 'Browse tasks',
	'learn.boardLabel': 'Go board, {size} by {size}. {ask}',
	'learn.next': 'Next',
	'learn.retry': 'Try again',
	'learn.showMe': 'Show me',
	'learn.hint': 'Hint',
	'learn.showing': 'Watch …',
	'learn.shown': 'Your turn!',
	'learn.taskName': 'Task {number}: {ask}',
	'learn.cardSolved': 'Solved',
	'learn.cardOpen': 'Open',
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
		one: 'White ran on and has one liberty now. Better: play on the last liberty right away.',
		other:
			'White got away and has {count} liberties now. You had to play on the last liberty before White did.'
	},
	'learn.why.leftAlone': 'White played on your stone’s last liberty. It is captured.',
	'learn.why.leftInAtari':
		'Your stone was in atari, and White captured it. Give it more liberties.',
	'learn.why.lastLiberty': {
		one: 'Not yet: the white stones still have one liberty. Play exactly there.',
		other: 'Not yet: the white stones still have {count} liberties.'
	},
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
		'Your stone is out of atari, but now White has saved its own as well. Capturing does both at once.',
	'learn.yes': 'Yes',
	'learn.no': 'No',
	'learn.black': 'Black',
	'learn.white': 'White',
	'learn.points': '{n} points',
	'learn.pass': 'Pass',
	'learn.whitePassed': 'White passes.',
	'learn.thinking': 'KataGo is thinking …',
	'learn.noKataGo':
		'KataGo is not computing right now, for example because your KGS game is running. So the map is missing.',
	'learn.why.cutBoth':
		'Cut! White could save only one stone. The glowing one has only one liberty left. Capture it.',
	'learn.why.joined':
		'White has connected the two stones. Play right between them before White does.',
	'learn.why.connected': 'Connected! Your stones are one group now and share all liberties.',
	'learn.why.cutOff': 'White played in between. Your two stones are cut apart now.',
	'learn.why.lives': 'You did it! Your group gets two eyes whatever White does. It is alive.',
	'learn.why.killed':
		'Well done! There is no room left for two eyes whatever White does. The white group is dead.',
	'learn.why.died':
		'White played inside. Now there is not enough room for two eyes, and your group is dead.',
	'learn.why.itLives': 'White took the key point and gets two eyes now. The group is alive.',
	'learn.why.closed': {
		one: 'Closed! The border has no gap left. You have {count} point of territory.',
		other: 'Closed! The border has no gap left. You have {count} points of territory.'
	},
	'learn.why.cameIn':
		'White stands in the gap of your border now. From there White walks into your territory.',
	'learn.why.closedSmall': {
		one: 'Closed as well, but with one point of territory less. Play right into the gap.',
		other: 'Closed as well, but with {count} points of territory less. Play right into the gap.'
	},
	'learn.2-1.ask': 'Connect your two stones.',
	'learn.2-1.intro': 'Connected stones stick together. Apart they are easier to capture.',
	'learn.2-1.tip': 'There is exactly one free point between the two.',
	'learn.2-2.ask': 'Cut the two white stones apart and capture one.',
	'learn.2-2.intro': 'Stones lying diagonally are not connected yet. That is where you can cut.',
	'learn.2-2.tip': 'One point touches both white stones.',
	'learn.2-3.ask': 'Try to play in the middle of the white stones.',
	'learn.2-3.intro': 'There is a kind of move that is forbidden. Try it!',
	'learn.2-3.tip': 'The point has White all around it.',
	'learn.2-3.done':
		'Not possible! Your stone would have no liberty there. Such moves are forbidden.',
	'learn.2-3.wrong': 'You could play there. Find the point with White all around it.',
	'learn.2-4.ask': 'Capture the three white stones in the corner.',
	'learn.2-4.intro':
		'One exception: when your move captures, you may also play on a point without a liberty.',
	'learn.2-4.tip': 'The white stones have only the corner point left.',
	'learn.2-5.ask': 'White has just captured a stone of yours there. Take back at once!',
	'learn.2-5.intro': 'Two stones could capture each other here again and again. This is called ko.',
	'learn.2-5.tip': 'Play on the empty point between the four white stones.',
	'learn.2-5.done':
		'Not at once! In a ko you have to play somewhere else first. Otherwise it would go back and forth forever.',
	'learn.2-5.wrong': 'Try it exactly where your stone was.',
	'learn.2-6.ask': 'Ko! Play elsewhere first: threaten the white stone below.',
	'learn.2-6.intro':
		'If you threaten something elsewhere, White usually answers there. After that you may take back in the ko.',
	'learn.2-6.tip': 'Take a liberty away from the white stone below.',
	'learn.2-6.threat':
		'Atari! White saves the stone. Now the board looks different – you may take back.',
	'learn.2-6.wrong': 'That does not threaten the white stone below yet. Play right next to it.',
	'learn.2-6.back': 'Now take back in the ko.',
	'learn.2-6.done': 'Taken back! Now White may not retake at once and has to find a threat first.',
	'learn.2-6.wrongBack': 'Play on the empty point between the four white stones above.',
	'learn.3-1.ask': 'Click on the eye of the black group.',
	'learn.3-1.intro': 'A free point fully surrounded by your connected stones is called an eye.',
	'learn.3-1.tip': 'The eye lies in the middle of the group.',
	'learn.3-1.wrong': 'That is not an eye. Find the free point Black surrounds on all sides.',
	'learn.3-1.end':
		'Right. White may not play into an eye as long as the group has liberties outside.',
	'learn.3-1a.ask': 'Capture the white group. It has only one eye.',
	'learn.3-1a.intro':
		'Now you attack. At the start the white stones have one eye and two liberties outside. The glowing points are their liberties.',
	'learn.3-1a.tip': 'Close the liberties outside first.',
	'learn.3-1a.one': 'Good. Now White has only one liberty left outside.',
	'learn.3-1a.more': 'Close the last liberty outside as well.',
	'learn.3-1a.two': 'Now the white stones only have their eye left.',
	'learn.3-1a.last': 'Now play into the eye.',
	'learn.3-1a.end':
		'Captured! In the end an eye is only one liberty. Whoever fills it captures the group.',
	'learn.3-1a.wrong': 'That takes no liberty from the white stones. Play right next to them.',
	'learn.3-1a.tip2': 'One liberty outside is still free.',
	'learn.3-1a.tip3': 'Everything outside is closed. The last liberty is the eye.',
	'learn.3-1a.wrongLast': 'The white stones have only one liberty left: their eye.',
	'learn.3-1a.early': {
		one: 'Too early: your stone would have no liberty there, and the white stones still have one outside.',
		other:
			'Too early: your stone would have no liberty there, and the white stones still have {count} outside.'
	},
	'learn.3-1b.ask': 'Play into the eye in the corner.',
	'learn.3-1b.intro':
		'This white group has two eyes. A group nobody can capture any more is alive. Try whether you can get in.',
	'learn.3-1b.tip': 'The eye in the corner is at the top left.',
	'learn.3-1b.first':
		'Forbidden: your stone would have no liberty there and captures nothing – the group still has its other eye.',
	'learn.3-1b.wrong': 'Play into the eye in the corner, at the very top left.',
	'learn.3-1b.second': 'Now try the other eye.',
	'learn.3-1b.end':
		'Forbidden as well. You may not play into either eye alone, and both at once is impossible. That is why the group is alive for ever.',
	'learn.3-1b.tip2': 'The other eye is right next to the first one.',
	'learn.3-1b.wrongSecond': 'Play into the other eye, just to the right.',
	'learn.3-2.ask': 'Is this black group alive?',
	'learn.3-2.intro':
		'Outside it is completely surrounded. Inside it has two eyes. A group nobody can capture any more is alive.',
	'learn.3-2.tip': 'White would have to fill both eyes at the same time.',
	'learn.3-2.yes':
		'Right! White may not play into either eye: the other one always stays free. The group is alive.',
	'learn.3-2.no':
		'It is! If White plays into one eye, Black still has the other. That is why White may not play there at all.',
	'learn.3-3.ask': 'Is the glowing point a real eye?',
	'learn.3-3.intro': 'An eye is only real if the stones around it truly hang together.',
	'learn.3-3.tip': 'Is the black stone at the upper left connected to the others?',
	'learn.3-3.real': 'Real eye',
	'learn.3-3.false': 'False eye',
	'learn.3-3.yes':
		'Right, it is false. The left stone is not connected to the others, and White can capture it there.',
	'learn.3-3.no':
		'See what White does: the left stone is not connected to the others and gets captured. The eye is false.',
	'learn.3-3a.ask': 'Is it alive?',
	'learn.3-3a.intro':
		'Look at the black stones in three corners. For each question White is to move. Watch the eyes: which group is alive, which one is dead?',
	'learn.3-3a.tip': 'Count the real eyes of each group.',
	'learn.3-3a.lives': 'Alive',
	'learn.3-3a.dead': 'Dead',
	'learn.3-3a.q1': 'Top left – White is to move. Is this group alive?',
	'learn.3-3a.yes1': 'Right, it is alive: it has two real eyes, and White may play into neither.',
	'learn.3-3a.no1': 'It is alive: it has two real eyes, and White may play into neither.',
	'learn.3-3a.q2': 'Top right – White is to move. Is this group alive?',
	'learn.3-3a.yes2':
		'Right, it is dead: it has only one eye. White plays outside first, then into the eye.',
	'learn.3-3a.no2':
		'It is dead: with only one eye, White plays outside first and then into the eye.',
	'learn.3-3a.q3': 'Bottom right – White is to move. Is this group alive?',
	'learn.3-3a.yes3':
		'Right, it is dead: the left eye is false – the two stones next to it are not part of the group. White plays into it and captures both, then only one eye is left.',
	'learn.3-3a.no3':
		'It is dead: the left eye is false – the two stones next to it are not part of the group. White plays into it and captures both, then only one eye is left.',
	'learn.nextMove': 'Next move ›',
	'learn.3-4.ask': 'Save your group: make two eyes.',
	'learn.3-4.intro': 'A space of three points in a row. Whoever plays the right point first wins.',
	'learn.3-4.tip': 'Only one of the three points splits the space into two eyes.',
	'learn.3-5.ask': 'Now the other way round: stop White from getting two eyes.',
	'learn.3-5.intro': 'Play on the point White would like to have.',
	'learn.3-5.tip': 'Where would White play to split the space?',
	'learn.3-6.ask': 'Does Black still have to play here to be alive?',
	'learn.3-6.intro': 'Four points in a row. To waste nothing, play only where you have to.',
	'learn.3-6.tip': 'What do you do if White plays on one of the two middle points?',
	'learn.3-6.yes':
		'Right! If White plays on one middle point, you take the other. The group is alive already.',
	'learn.3-6.no':
		'No need: if White plays on one middle point, you take the other. The group is alive already.',
	'learn.3-7.ask': 'Can Black still save this group?',
	'learn.3-7.intro': 'Four points again, but this time as a square.',
	'learn.3-7.tip': 'Try it in your head: are there two separate eyes after your move?',
	'learn.3-7.yes':
		'Right, it is dead. Wherever Black plays, White takes the point diagonally opposite.',
	'learn.3-7.no':
		'Sadly not. Wherever Black plays, White takes the point diagonally opposite. The square is dead.',
	'learn.3-8.ask': 'Save the surrounded group.',
	'learn.3-8.intro': 'A bigger board, the same idea: one point splits the space best.',
	'learn.3-8.tip': 'Which point touches the most other free points?',
	'learn.4-1.ask': 'Click all of Black’s territories.',
	'learn.4-1.intro':
		'Free points surrounded by one colour only are territory. Each of them counts one point in the end.',
	'learn.4-1.tip': 'Black has two territories: one at the top, one at the bottom.',
	'learn.4-1.wrong': 'This point is not Black’s. Find free points that only black stones touch.',
	'learn.4-1.end': 'Right. Black has 9 and 15 points here, 24 together.',
	'learn.4-2.ask': 'Close your border.',
	'learn.4-2.intro':
		'Your territory is on the left, White’s on the right. But your wall still has a gap.',
	'learn.4-2.tip': 'Follow the black wall from top to bottom.',
	'learn.4-3.ask': 'Click all dead stones.',
	'learn.4-3.intro':
		'Stones inside the other side’s territory that cannot live any more are dead. At the end they are simply taken off.',
	'learn.4-3.tip': 'One stone of each colour lies all alone in the other’s territory.',
	'learn.4-3.wrong': 'That is not a dead stone. Find stones lying alone in the other’s territory.',
	'learn.4-3.end': 'Right. Dead stones count like captured ones: one point for the other side.',
	'learn.fill.tapDead': 'Take the dead stones off the board: tap them.',
	'learn.fill.placeBlack': {
		one: 'Put Black’s prisoner into White’s territory.',
		other: 'Put Black’s {count} prisoners into White’s territory, one after the other.'
	},
	'learn.fill.placeWhite': {
		one: 'Put White’s prisoner into Black’s territory.',
		other: 'Put White’s {count} prisoners into Black’s territory, one after the other.'
	},
	'learn.fill.count': 'Free points in the territory – Black: {black} points, White: {white} points',
	'learn.fill.notTheirs':
		'Not here: prisoners go into the other side’s territory. Find a free point there.',
	'learn.fill.taken': 'There is a stone already. Find a free point.',
	'learn.fill.notDead':
		'This stone is not dead. Dead stones lie alone in the other side’s territory.',
	'learn.fill.dead': 'Off it goes: the dead stone joins the prisoners.',
	'learn.fill.placed': 'Good.',
	'learn.prisoners.black': { one: 'Captured by Black: 1', other: 'Captured by Black: {count}' },
	'learn.prisoners.white': { one: 'Captured by White: 1', other: 'Captured by White: {count}' },
	'learn.4-3a.ask': 'Put the prisoners into White’s territory.',
	'learn.4-3a.intro':
		'The captured stones lie beside the board. At the end you put them into the other side’s territory. Each one fills a free point there.',
	'learn.4-3a.tip': 'White’s territory is on the right.',
	'learn.4-3a.end':
		'Done. White now has {white} points instead of {before}, Black {black}. Had Black added the {count} prisoners to his points instead – {blackSum} against {whiteSum} –, the difference would be the same: {lead} points.',
	'learn.4-4.ask': 'Play the game to its end.',
	'learn.4-4.intro':
		'At the top and at the bottom the borders are still open. Close them. When a move gains nothing any more, you pass. When both pass, it is over.',
	'learn.4-4.tip': 'Play at the top or bottom edge where Black and White meet.',
	'learn.4-4.done':
		'The end: both have passed. On the board Black has {black} points, White {white}.',
	'learn.4-4.end':
		'In real games single points between Black and White often stay empty. They belong to nobody and do not count.',
	'learn.4-4.open':
		'Both have passed, but something is still open: a border, or a stone that can be captured.',
	'learn.4-5.ask': 'Count: how many points does Black have?',
	'learn.4-5.intro':
		'Territory and captured stones count together. White gets 6.5 points extra because Black was allowed to start. This is called komi.',
	'learn.4-5.tip': 'First count Black’s free points, then add the captured stones.',
	'learn.4-5.count': 'Black has captured {black}, White {white}. Komi for White: {komi}.',
	'learn.4-5.yes': 'Right: 25 points of territory and 2 captured stones, 27 together.',
	'learn.4-5.no': 'Not quite. It is 25 points of territory and 2 captured stones, 27 together.',
	'learn.4-5.who': 'White has 20 points of territory and 1 captured stone. Who wins with komi?',
	'learn.4-5.yesWho': 'Right! White gets 21 + 6.5 = 27.5 and wins by half a point.',
	'learn.4-5.noWho': 'Do not forget the komi: 21 + 6.5 = 27.5. White wins by half a point.',
	'learn.4-5a.ask': 'All prisoners are in. How many free points does Black have?',
	'learn.4-5a.intro':
		'This is how you count at a real board: first the dead stones come off, then each side puts its prisoners into the other’s territory, then you count the free points.',
	'learn.4-5a.tip': 'Dead stones lie alone in the other side’s territory.',
	'learn.4-5a.yes': 'Right.',
	'learn.4-5a.no': 'Count again, only the free points in Black’s territory.',
	'learn.4-5a.who': 'White gets {komi} points komi on top. Who wins?',
	'learn.4-5a.yesWho': 'Right, White wins.',
	'learn.4-5a.noWho': 'White wins: add the {komi} points komi to White’s free points.',
	'learn.4-5a.end':
		'White wins by {lead} points. The same comes out as in task 4-5 with territory and prisoners: Black {blackSum}, White {whiteSum} with komi. A captured stone is one point. A dead stone brings its point in the territory and joins the prisoners as well.',
	'learn.5-1.ask': 'Fence in the 9 glowing points with as few stones as possible.',
	'learn.5-1.intro':
		'Where is it easiest to make territory? Try the corner, the side and the middle. Click one of your stones to take it away again.',
	'learn.5-1.tip': 'The edge helps you: no fence is needed there.',
	'learn.5-1.used': { one: '{count} stone', other: '{count} stones' },
	'learn.5-1.best': {
		one: 'Fenced in with {count} stone – fewer is not possible.',
		other: 'Fenced in with {count} stones – fewer is not possible.'
	},
	'learn.5-1.more': {
		one: 'Fenced in with {count} stone. It works with {best}, too.',
		other: 'Fenced in with {count} stones. It works with {best}, too.'
	},
	'learn.5-1.end':
		'For the same 9 points: 6 stones in the corner, 9 at the side, 12 in the middle. That is why games mostly start in the corners.',
	'learn.5-2.ask': 'Where does this black wall help more?',
	'learn.5-2.intro': 'A wall works far beyond its stones. This is called influence.',
	'learn.5-2.tip':
		'On one side there is a lot of open space, on the other White already holds the edge.',
	'learn.5-2.left': 'Left, towards the edge',
	'learn.5-2.right': 'Right, towards the middle',
	'learn.5-2.yes':
		'Right! On the left White stands at the edge already. On the right there is a lot of open space, that is where the wall helps more.',
	'learn.5-2.no':
		'Rather the right: on the left White stands at the edge already. On the right there is a lot of open space, that is where the wall helps more.',
	'learn.5-3.ask': 'Edge or middle? Click A or B and compare.',
	'learn.5-3.intro':
		'A is at the edge, B in the middle. Territory comes more easily at the edge, influence rather in the middle. There is no wrong answer.',
	'learn.5-3.tip': 'Click both, one after the other, and watch how the map changes.',
	'learn.5-3.a':
		'This is how KataGo estimates the board after A: the left edge turns rather black.',
	'learn.5-3.b':
		'This is how KataGo estimates the board after B: the middle turns rather black, but little of it is safe yet.',
	'learn.5-3.even': 'KataGo finds both about equally good.',
	'learn.5-3.aBetter': {
		one: 'KataGo finds A about {count} point better.',
		other: 'KataGo finds A about {count} points better.'
	},
	'learn.5-3.bBetter': {
		one: 'KataGo finds B about {count} point better.',
		other: 'KataGo finds B about {count} points better.'
	},
	'learn.finished': 'You made it! You know the rules and can play your first game. Have fun!',
	'learn.goReplay': 'Watch famous games',
	'learn.goPlay': 'Play on KGS',
	'learn.2-2.tip2': 'Play on the last liberty of the glowing stone.',
	'learn.2-6.tip2': 'Play on the glowing point: your stone was there before.',
	'learn.4-5.tip2': 'For White add up territory, the captured stone and komi.',
	'learn.4-4.more': 'White has answered. See whether something is still open at the top or bottom.',
	'learn.4-4.shut': 'All borders are closed. No move gains points any more: you can pass.',
	'learn.map': 'This is how KataGo estimates the board. Bigger squares are safer.',
	'learn.cursor': 'Column {x}, row {y}: {what}',
	'learn.cursor.empty': 'free',
	'learn.cursor.lit': 'free, glowing',
	'learn.cursor.black': 'black stone',
	'learn.cursor.white': 'white stone',
	'learn.keys': 'Go board. Move with the arrow keys, play with Enter.',
	'learn.word.liberty': 'Liberty: a free point right next to a stone.',
	'learn.word.captured': 'Captured: a stone without a liberty comes off the board.',
	'learn.word.atari': 'Atari: only one liberty left.',
	'learn.word.ko': 'Ko: a stone may not be taken back at once.',
	'learn.word.eye': 'Eye: a free point fully surrounded by stones of one group.',
	'learn.word.alive': 'A group is alive when nobody can capture it any more. Otherwise it is dead.',
	'learn.word.territory': 'Territory: free points surrounded by one colour only.',
	'learn.word.komi': 'Komi: 6.5 points extra for White.',
	'learn.word.influence': 'Influence: the effect of stones on the empty board.',
	'learn.6-1.ask': 'Capture or save?',
	'learn.6-1.intro':
		'Two groups are in danger: two black stones and two white ones. You have one move.',
	'learn.6-1.tip': 'One move can do both: capture and save.',
	'learn.6-1.ran':
		'Saved – but now White saves its stones as well. Capturing would have done both.',
	'learn.6-2.ask': 'Can this group live?',
	'learn.6-2.intro':
		'The black group at the edge has room for two eyes – if you find the right point.',
	'learn.6-2.tip': 'Split the free room into two eyes.',
	'learn.6-2.again': 'And here, at another side?',
	'learn.6-3.ask': 'Play on or pass?',
	'learn.6-3.intro':
		'Two almost finished boards. On one White can still get in, on the other everything is closed.',
	'learn.6-3.tip': 'Look for a hole in the black wall.',
	'learn.6-3.board': 'Board {n}',
	'learn.6-3.pick': 'On which board do you still have to play?',
	'learn.6-3.closed': 'Everything is closed here: White gets in nowhere. Here you would pass.',
	'learn.6-3.close': 'Right, there is still a hole here. Close the border.',
	'learn.6-4.ask': 'Play the game to its end and count.',
	'learn.6-4.intro':
		'An almost finished game. Close the open places at the border, then both pass. After that you take the dead stones off, put the prisoners in and count – with komi.',
	'learn.6-4.tip': 'Look at the edge: where does the black wall have a hole?',
	'learn.6-4.count': 'All prisoners are in. How many free points does Black have?',
	'learn.6-4.yes': 'Right.',
	'learn.6-4.no': 'Count again, only the free points in Black’s territory.',
	'learn.6-4.who': 'White gets {komi} points komi on top. Who wins?',
	'learn.6-4.yesWho': 'Right, White wins – just barely.',
	'learn.6-4.noWho': 'White wins: add the {komi} points komi to White’s free points.',
	'learn.6-4.end':
		'Done! White wins by {lead} points. Counted with territory and prisoners: Black {blackSum}, White {whiteSum} with komi. Now you can play a game to its end and count it.',
	'learn.exam.ownTerritory':
		'That is your own territory: a stone here costs you a point. Take it back.',
	'learn.exam.notHere':
		'This move closes nothing. Take it back and close the open places at the border.',
	'learn.exam.takeBack': 'Take your last move back first.',
	'learn.exam.stillOpen': 'Do not pass yet: something at the border is still open.',
	'learn.exam.bothPassed': 'Both have passed. Now we count.',
	'learn.exam.closed': 'Good, that is closed.',
	'learn.exam.whiteIn': 'White comes in at the other open place. What now?',
	'learn.exam.undone': 'Taken back.',
	'learn.exam.over': 'The game is over.',
	'learn.exam.pass': 'Pass',
	'learn.exam.undo': 'Take back',
	'learn.new': 'New',
	'learn.pool.capture.ask': 'Capture the white stone.',
	'learn.pool.capture.intro': 'A white stone has only one liberty left.',
	'learn.pool.capture.tip': 'Take its last liberty.',
	'learn.pool.save.ask': 'Save your stone.',
	'learn.pool.save.intro': 'Your stone has only one liberty left: it is in atari.',
	'learn.pool.save.tip': 'Extend to where it gets new liberties.',
	'learn.pool.connect.ask': 'Connect your two stones.',
	'learn.pool.connect.intro':
		'Two black stones stand close together. White wants to cut them apart.',
	'learn.pool.connect.tip': 'Play between them.',
	'learn.pool.cut.ask': 'Capture one of the white stones.',
	'learn.pool.cut.intro':
		'Two white stones are only joined diagonally. If you cut them apart, White can save only one.',
	'learn.pool.cut.tip': 'Play on the point where they would connect.',
	'learn.pool.both.ask': 'Capture or save?',
	'learn.pool.both.intro':
		'Two groups are in danger: two black stones and two white ones. You have one move.',
	'learn.pool.both.tip': 'One move can do both: capture and save.',
	'learn.pool.live.ask': 'Make two eyes.',
	'learn.pool.live.intro':
		'Your group is surrounded. Inside there is room for two eyes – if you find the right point.',
	'learn.pool.live.tip': 'Play on the point that touches all the other free points.',
	'learn.pool.kill.ask': 'Stop the two eyes.',
	'learn.pool.kill.intro':
		'The white group is surrounded. Inside it has room for eyes – take its most important point.',
	'learn.pool.kill.tip': 'Play on the point that touches all the other free points.',
	'learn.pool.close.ask': 'Close your border.',
	'learn.pool.close.intro':
		'Your territory is almost finished. But the black wall still has a hole.',
	'learn.pool.close.tip': 'Go along the black wall stone by stone.',
	'learn.pool.countEasy.ask': 'How many points of territory does Black have?',
	'learn.pool.countEasy.intro':
		'The borders are closed. Count the free points only Black surrounds.',
	'learn.pool.countEasy.tip': 'Count row by row.',
	'learn.pool.countEasy.no': 'Count again: only the free points in Black’s territory.',
	'learn.pool.countEasy.end': 'Counted right: Black has {black} points of territory.',
	'learn.pool.countMedium.ask': 'All prisoners are in. How many free points does Black have?',
	'learn.pool.countMedium.intro':
		'First each side puts its prisoners into the other’s territory, then you count the free points.',
	'learn.pool.countMedium.tip': 'Count row by row.',
	'learn.pool.countMedium.no': 'Count again: only the free points in Black’s territory.',
	'learn.pool.countMedium.end': 'Right: Black has {black} free points, White {white}.',
	'learn.pool.countHard.ask': 'All prisoners are in. How many free points does Black have?',
	'learn.pool.countHard.intro':
		'Dead stones off, prisoners in, count – and do not forget the komi.',
	'learn.pool.countHard.tip': 'Dead stones lie alone in the other side’s territory.',
	'learn.pool.countHard.no': 'Count again: only the free points in Black’s territory.',
	'learn.pool.countHard.end': 'Done: White wins by {lead} points.',
	'learn.pool.yes': 'Right.',
	'learn.pool.who': 'White gets {komi} points komi on top. Who wins?',
	'learn.pool.yesWho': 'Right, White wins.',
	'learn.pool.noWho': 'White wins: add the {komi} points komi to White’s free points.',
	'learn.round.title': 'All mixed',
	'learn.round.intro':
		'Five positions from everything you have learnt – without saying what it is about. Does not count for your progress.',
	'learn.round.easy': 'Easy',
	'learn.round.medium': 'Medium',
	'learn.round.hard': 'Hard',
	'learn.round.summary': '{solved} of {total} done, {clean} without a hint',
	'learn.round.missed': 'Have another look at these:',
	'learn.round.again': 'Look again',
	'learn.round.more': 'Another round',
	'learn.round.goOn': 'How to go on:',
	'learn.fill.noStone':
		'There is no stone here. Dead stones lie alone in the other side’s territory.',
	'learn.fill.tipDead': 'Dead stones lie alone in the other side’s territory.',
	'learn.fill.tipPlace': 'Prisoners go into the other side’s territory – onto a free point there.',
	'learn.fill.exam.ask': 'Count it.',
	'learn.fill.exam.intro':
		'Both have passed. Now you take the dead stones off, put the prisoners in and count – with komi.',
	'learn.fill.exam.tip': 'Dead stones lie alone in the other side’s territory.',
	'learn.fill.exam.end':
		'Done! White wins by {lead} points. Counted with territory and prisoners: Black {blackSum}, White {whiteSum} with komi. Now you can play a game to its end and count it.'
};
