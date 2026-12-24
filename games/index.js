// Every game on the menu. To add one: make its folder with a screen.js and a
// phone.js (see README.md), then remove `soon` here.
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
      'Right guess: 1 point. Foul: 1 point to the team that buzzed.',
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
      'One clue-master per team scans in and sees a secret map of the stars.',
      'They give one word and a number: how many squares the clue fits.',
      'The team picks squares one at a time, with one guess more than the number.',
      'A wrong square ends the turn. The black hole loses the game.',
    ],
    ready(players) {
      const missing = ['A', 'B'].filter((t) => !players.some((p) => p.team === t));
      if (!missing.length) return null;
      return missing.length === 2 ? 'Each team needs a clue-master' : `Team ${missing[0]} needs a clue-master`;
    },
    settings: [
      { key: 'pack', label: 'Words', initial: 'mixed', options: [['mixed', 'Mixed'], ['everyday', 'Everyday'], ['science', 'Science']] },
    ],
    screen: () => import('./star-chart/screen.js'),
    phone: () => import('./star-chart/phone.js'),
  },
  { id: 'eclipse', section: 'group', title: 'Eclipse', kind: 'Hidden roles', pitch: 'Something hunts the village when the light goes.', soon: true },
  { id: 'stowaway', section: 'group', title: 'Stowaway', kind: 'Find the odd one out', pitch: 'Everyone knows where you are, except one.', soon: true },
  { id: 'fathom', section: 'two', title: 'Fathom', kind: 'Sea battle', pitch: 'Hide your fleet. Find theirs.', soon: true },
  { id: 'binary', section: 'two', title: 'Binary', kind: 'Co-op word grid', pitch: 'Clear the word grid together, half a map each.', soon: true },
];

export const gameById = (id) => games.find((game) => game.id === id);
