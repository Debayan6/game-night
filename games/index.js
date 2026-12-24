// Every game on the menu. To add one: make its folder with a screen.js and a
// phone.js (see README.md), then remove `soon` here.
//
//   section   'two' (n = 2) or 'group' (n > 2)
//   teams     true if players pick Team A or Team B when joining
//   ready     given the online players, returns null when the game can start,
//             or a short sentence saying what is missing
//   settings  choices shown in the lobby; the first `value` listed as
//             `initial` is preselected

export const games = [
  {
    id: 'dark-matter',
    section: 'group',
    title: 'Dark Matter',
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
      { key: 'turns', label: 'Turns per team', initial: 3, options: [[2, '2'], [3, '3'], [5, '5']] },
    ],
    screen: () => import('./dark-matter/screen.js'),
    phone: () => import('./dark-matter/phone.js'),
  },
  { id: 'star-chart', section: 'group', title: 'Star Chart', pitch: 'Twenty-five words, two clue-masters, one secret map.', soon: true },
  { id: 'eclipse', section: 'group', title: 'Eclipse', pitch: 'Something hunts the village when the light goes.', soon: true },
  { id: 'stowaway', section: 'group', title: 'Stowaway', pitch: 'Everyone knows where you are, except one.', soon: true },
  { id: 'fathom', section: 'two', title: 'Fathom', pitch: 'Hide your fleet. Find theirs.', soon: true },
  { id: 'binary', section: 'two', title: 'Binary', pitch: 'Clear the word grid together, half a map each.', soon: true },
];

export const gameById = (id) => games.find((game) => game.id === id);
