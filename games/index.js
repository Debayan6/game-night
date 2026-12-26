// Every game on the menu. To add one: make its folder with a screen.js and a
// phone.js (see README.md), then add it here. `soon: true` shows it greyed out.
//
//   section   'two' (n = 2) or 'group' (n > 2)
//   teams     true if players pick Team A or Team B when joining
//   ready     given the online players, returns null when the game can start,
//             or a short sentence saying what is missing
//   kind      what sort of game it is, in plain words
//   settings  choices shown in the lobby: `options` makes buttons, `range`
//             [min, max] makes a slider, and `initial` is preselected
//   summary   optional line under the settings, given the chosen values

export const games = [
  {
    id: 'dark-matter',
    section: 'group',
    title: 'Tabooo',
    kind: 'Forbidden-words guessing',
    pitch: 'Describe the word. Five words are off limits.',
    players: '4 or more, two teams',
    teams: true,
    rules: [
      'One clue-giver describes a secret word to their own team.',
      'Five words are forbidden, and so is any part of the secret word.',
      'The other team sees the card and buzzes if a forbidden word slips out.',
      'Right guess: 1 point. Foul: 1 point to the other team. A pass costs nothing.',
    ],
    ready(players) {
      const short = ['A', 'B'].filter((t) => players.filter((p) => p.team === t).length < 2);
      if (!short.length) return null;
      return short.length === 2 ? 'Each team needs 2 players' : `Team ${short[0]} needs 2 players`;
    },
    settings: [
      { key: 'pack', label: 'Words', initial: 'mixed', options: [['mixed', 'Mixed'], ['everyday', 'Everyday'], ['science', 'Science']] },
      { key: 'seconds', label: 'Seconds per turn', initial: 60, options: [[45, '45'], [60, '60'], [90, '90']] },
      { key: 'turns', label: 'Rounds', initial: 3, range: [1, 10] },
    ],
    summary: ({ turns, seconds }) => `${turns * 2} turns, ${turns} for each team. About ${Math.ceil(turns * 2 * seconds / 60)} minutes of play.`,
    screen: () => import('./dark-matter/screen.js'),
    phone: () => import('./dark-matter/phone.js'),
  },
  {
    id: 'star-chart',
    section: 'group',
    title: 'Code-Namez',
    kind: 'Word grid spies',
    pitch: 'Twenty-five words, two clue-masters, one secret map.',
    players: '4 or more, only two phones needed',
    teams: true,
    rules: [
      'Only the two clue-masters need a phone. Theirs shows a secret map of the stars.',
      'They give one word and a number: how many squares the clue fits.',
      'Your team says words, the clue-master flips them: up to the number plus one.',
      'A wrong word or no time left ends the turn. The black hole loses the game.',
    ],
    ready(players) {
      const missing = ['A', 'B'].filter((t) => !players.some((p) => p.team === t));
      if (!missing.length) return null;
      return missing.length === 2 ? 'Each team needs a clue-master' : `Team ${missing[0]} needs a clue-master`;
    },
    settings: [
      { key: 'pack', label: 'Words', initial: 'mixed', options: [['mixed', 'Mixed'], ['everyday', 'Everyday'], ['science', 'Science']] },
      { key: 'seconds', label: 'Seconds to guess', initial: 90, options: [[30, '30'], [60, '60'], [90, '90'], [120, '120'], [180, '180'], [0, 'Off']] },
    ],
    screen: () => import('./star-chart/screen.js'),
    phone: () => import('./star-chart/phone.js'),
  },
  {
    id: 'were-wolvez',
    section: 'group',
    title: 'Were-Wolvez',
    kind: 'Hidden roles',
    pitch: 'Wolves hunt at night. By day you vote.',
    players: '5 to 18, a phone each',
    rules: [
      'Every phone shows a secret role: wolf, seer, doctor or villager.',
      'At night the wolves choose a victim, the seer checks one player and the doctor protects one.',
      'By day everyone argues, then votes. More than half must agree to throw someone out.',
      'The village wins when no wolf is left. The wolves win when they are as many as the others.',
    ],
    ready: (players) => (players.length < 5 ? `Needs 5 players, ${5 - players.length} more` : players.length > 18 ? 'At most 18 can play' : null),
    settings: [
      { key: 'minutes', label: 'Minutes to discuss', initial: 3, range: [1, 10] },
    ],
    summary: () => 'One wolf with 5 or 6 players, two from 7, three from 12. There is always a seer and a doctor.',
    screen: () => import('./were-wolvez/screen.js'),
    phone: () => import('./were-wolvez/phone.js'),
  },
  {
    id: 'spyfalll',
    section: 'group',
    title: 'Spyfalll',
    kind: 'Find the odd one out',
    pitch: 'Everyone knows where you are, except one.',
    players: '3 to 12, a phone each',
    rules: [
      'All phones show the same secret place, except one: the spy’s.',
      'Take turns asking each other questions. You can’t ask back the person who just asked you.',
      'Once a round you may stop the clock and accuse. Everyone else must agree.',
      'The spy wins by not being caught, or by naming the place while the clock runs.',
    ],
    ready: (players) => (players.length < 3 ? `Needs 3 players, ${3 - players.length} more` : players.length > 12 ? 'At most 12 can play' : null),
    settings: [
      { key: 'minutes', label: 'Minutes per round', initial: 8, range: [3, 15] },
      { key: 'rounds', label: 'Rounds', initial: 3, range: [1, 8] },
    ],
    summary: () => 'Spy: 2 points for escaping, 4 for naming the place or if you vote out someone innocent. Others: 1 point each, 2 for the accuser.',
    screen: () => import('./spyfalll/screen.js'),
    phone: () => import('./spyfalll/phone.js'),
  },
  {
    id: 'battle-shipz',
    section: 'two',
    title: 'Battle-Shipz',
    kind: 'Sea battle',
    pitch: 'Hide your fleet. Sink theirs.',
    players: '2 players, a phone each',
    rules: [
      'Hide five ships on your phone. They can’t overlap or lie diagonally.',
      'Take turns firing at squares. The big screen shows hits and misses.',
      'A hit names the ship. When all its squares are hit, it sinks.',
      'Sink the whole fleet to win.',
    ],
    ready: (players) => (players.length < 2 ? `Needs 2 players, ${2 - players.length} more` : null),
    settings: [
      { key: 'style', label: 'Shots', initial: 'classic', options: [['classic', 'One per turn'], ['salvo', 'Salvo: one per ship afloat']] },
    ],
    screen: () => import('./battle-shipz/screen.js'),
    phone: () => import('./battle-shipz/phone.js'),
  },
  {
    id: 'code-namez-duo',
    section: 'two',
    title: 'Code-Namez Duo',
    kind: 'Co-op word grid',
    pitch: 'Find fifteen agents together, half a map each.',
    players: '2 players, a phone each',
    rules: [
      'Each phone shows a different map of the same 25 words, with 9 green agents.',
      'Give each other clues: one word and a number. Guess as often as you like.',
      'Stopping or touching a bystander uses up a turn. An assassin loses the game.',
      'Find all 15 agents before the turns run out. After that, one mistake ends it.',
    ],
    ready: (players) => (players.length < 2 ? `Needs 2 players, ${2 - players.length} more` : null),
    settings: [
      { key: 'pack', label: 'Words', initial: 'mixed', options: [['mixed', 'Mixed'], ['everyday', 'Everyday'], ['science', 'Science']] },
      { key: 'turns', label: 'Turns', initial: 9, options: [[9, '9'], [10, '10'], [11, '11 (easier)']] },
    ],
    screen: () => import('./code-namez-duo/screen.js'),
    phone: () => import('./code-namez-duo/phone.js'),
  },
];

export const gameById = (id) => games.find((game) => game.id === id);
