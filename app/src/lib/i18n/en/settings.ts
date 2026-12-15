import type { settings as de } from '../de/settings.ts';
import type { Translation } from '../types.ts';

export const settings: Translation<typeof de> = {
	'settings.pageTitle': 'Settings – GoTV',
	'settings.title': 'Settings',
	'settings.language': 'Sprache / Language',
	'settings.languageHint': 'Applies at once and is remembered in this browser.',
	'settings.languageSystem': 'System default ({name})',
	'settings.machineTranslated':
		'This language is machine-translated and not yet proofread. A missing text shows in English. Improvements are welcome on GitHub.',
	'settings.design': 'Design',
	'settings.connection.title': 'Connection to KGS',
	'settings.connection.today': { one: 'Today 1 drop', other: 'Today {count} drops' },
	'settings.connection.week': { one: '1 in 7 days', other: '{count} in 7 days' },
	'settings.connection.recent': 'Latest',
	'settings.connection.none': 'No drops - the connection ran smoothly.',
	'settings.connection.clear': 'Clear the report',
	'settings.connection.relogin': '✓ logged in again',
	'settings.connection.seconds': ' ({seconds} s)',
	'settings.connection.note':
		'Kept in this browser only, 30 days. “Logged in elsewhere” does not count as a drop.',
	'settings.connection.kind.unknownChannel': 'KGS error “Unknown channel”',
	'settings.connection.kind.internalError': 'other KGS error (“Internal error”)',
	'settings.connection.kind.closed': 'connection closed by KGS',
	'settings.connection.kind.elsewhere': 'logged in elsewhere',
	'settings.connection.kind.otherLogout': 'logged out by KGS',
	'settings.connection.kind.network': 'network interrupted',
	'settings.font': 'Font:',
	'settings.font.noto': 'Noto Sans',
	'settings.font.bricolage': 'Bricolage',
	'settings.font.classic': 'Classic (Tahoma)',
	'settings.tone': 'Tone:',
	'settings.tone.paper': 'Warm paper',
	'settings.tone.yellow': 'Yellow',
	'settings.tone.red': 'Red',
	'settings.tone.blue': 'Blue',
	'settings.tone.green': 'Green (before)',
	'settings.designHint': 'Applies at once and is remembered in this browser.',
	'settings.navOrder': 'Menu order',
	'settings.navOrderHint':
		'What comes first at the top. While a broadcast is on, "Live" lights up - in the KGS order it then moves to the front.',
	'settings.navOrder.gotv.name': 'GoTV',
	'settings.navOrder.gotv.description': 'Broadcasts first, then KGS.',
	'settings.navOrder.kgs.name': 'KGS',
	'settings.navOrder.kgs.description':
		'Like a KGS client: Watch, Play, Chat, Search first. While a broadcast is on, Live comes first.',
	'settings.myData': 'My data',
	'settings.design.modern.name': 'Modern',
	'settings.design.modern.description':
		'Light and calm, with the board and the stream at the centre.',
	'settings.design.modernDark.name': 'Modern dark',
	'settings.design.modernDark.description':
		'The modern design in dark – easy on the eyes in the evening and in cinema mode.',
	'settings.design.oldschoolDark.name': 'Classic dark',
	'settings.design.oldschoolDark.description':
		'Classic in the evening: dark windows with the same frames and buttons, the board stays wood.',
	'settings.design.oldschool.name': 'Classic',
	'settings.design.oldschool.description':
		'Like classic Go programs: grey windows, a wooden board with shaded stones.',
	'settings.learnMenu.name': 'Show “Learn Go” in the menu',
	'settings.learnMenu.description':
		'The course for beginners. If you know the rules already, untick it – your progress stays saved.',
	'settings.sounds': 'Sounds while playing',
	'settings.soundsHint':
		'For your own KGS games – so you hear when it goes on, even away from the screen.',
	'settings.sounds.stones.name': 'Stone click',
	'settings.sounds.stones.description': 'On every move, your opponent’s too.',
	'settings.sounds.gameStart.name': 'Game start',
	'settings.sounds.gameStart.description':
		'A clear chime as soon as your game starts: automatch, accepted challenge, resumed game.',
	'settings.sounds.countdown.name': 'Time running out',
	'settings.sounds.countdown.description':
		'A beep for each of the last 10 seconds on your clock, the last 3 higher.',
	'settings.sounds.messages.name': 'Chat message',
	'settings.sounds.messages.description':
		'When someone writes to you: a private message or the chat of your running game.',
	'settings.sounds.variant': 'Sound: {sound}',
	'settings.sounds.variant.kaya': 'Kaya board',
	'settings.sounds.variant.thick': 'Thick board',
	'settings.sounds.variant.table': 'Table board',
	'settings.sounds.variant.room': 'Board in a room',
	'settings.sounds.variant.gongChord': 'Gong with chord',
	'settings.sounds.variant.deepGong': 'Deep gong',
	'settings.sounds.variant.bowl': 'Singing bowl',
	'settings.sounds.variant.bassPulse': 'Bass pulse',
	'settings.sounds.variant.ebowl': 'Electronic bowl',
	'settings.sounds.variant.pulse': 'Low pulse',
	'settings.sounds.variant.katrain': 'Clock (KaTrain)',
	'settings.sounds.variant.dingDong': 'Ding-dong',
	'settings.sounds.variant.smallBowl': 'Small bowl',
	'settings.sounds.variant.twoBowls': 'Two bowls',
	'settings.sounds.variant.drop': 'Drop',
	'settings.sounds.sample': 'Listen',
	'settings.streamOnLeave': 'Livestream when changing the page',
	'settings.streamOnLeave.hint':
		'What happens to a running livestream when you change the page in the bar at the top.',
	'settings.streamOnLeave.window': 'In a window of its own',
	'settings.streamOnLeave.window.description':
		'A window of its own with video and board that you can arrange or move to another screen. The player starts once more.',
	'settings.streamOnLeave.mini': 'Small window in GoTV',
	'settings.streamOnLeave.mini.description':
		'Goes on without a break in a corner of GoTV and returns into its card on its page.',
	'settings.gameWindows': 'Game windows',
	'settings.gameWindows.name': 'Open games in their own window',
	'settings.gameWindows.description':
		'As in CGoban: every game you click gets a window of its own; if it is open already, it comes to the front. The main window keeps the lists and chats.'
};
