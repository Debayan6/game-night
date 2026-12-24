// Word: five forbidden words. Add a line to add a card.
const EVERYDAY = `
Umbrella: rain, wet, open, handle, weather
Pillow: bed, sleep, head, soft, feathers
Passport: travel, country, airport, photo, stamp
Library: books, read, quiet, borrow, shelves
Popcorn: cinema, film, kernel, butter, snack
Elevator: up, floor, building, button, stairs
Wedding: bride, groom, marry, ring, dress
Dentist: teeth, mouth, drill, doctor, cavity
Campfire: tent, wood, marshmallow, burn, outdoors
Mirror: reflection, look, glass, face, bathroom
Pirate: ship, treasure, parrot, sea, eyepatch
Snowman: winter, carrot, build, cold, ball
Alarm clock: wake, morning, ring, time, snooze
Sandwich: bread, lunch, slice, filling, eat
Piano: keys, music, black, white, play
Lighthouse: sea, ship, tower, coast, lamp
Chess: king, board, queen, game, checkmate
Vampire: blood, bite, fangs, garlic, night
Suitcase: pack, travel, clothes, luggage, wheels
Kangaroo: Australia, jump, pouch, hop, animal
Birthday: cake, candles, party, age, present
Bicycle: wheels, pedal, ride, helmet, two
Toothbrush: teeth, clean, paste, mouth, bristles
Detective: crime, clue, solve, police, mystery
Pancake: breakfast, flip, syrup, batter, flat
Scarecrow: field, birds, farmer, straw, frighten
Homework: school, teacher, study, evening, assignment
Traffic light: red, green, stop, car, road
Honey: bee, sweet, sticky, jar, hive
Ladder: climb, step, up, rung, tall
Karaoke: sing, microphone, song, lyrics, bar
Fireworks: sky, explode, New Year, loud, colours
Penguin: ice, bird, waddle, black, Antarctica
Spider: web, legs, eight, insect, crawl
Hammock: swing, lie, trees, relax, net
Zebra: stripes, horse, black, white, Africa
Jigsaw puzzle: pieces, picture, fit, table, thousand
Haircut: scissors, short, barber, style, salon
Waterfall: river, drop, Niagara, cliff, flow
Queue: line, wait, stand, behind, shop
Lemon: yellow, sour, fruit, juice, squeeze
Ghost: haunt, dead, white, boo, spirit
Treadmill: run, gym, machine, belt, exercise
Balloon: air, party, pop, float, helium
Wallet: money, cards, pocket, leather, cash
Cactus: desert, spikes, plant, water, prickly
Tattoo: ink, skin, needle, permanent, arm
Hiccups: breath, water, sound, scare, throat
Magician: trick, hat, rabbit, wand, disappear
Laundry: clothes, wash, machine, dirty, detergent
Photographer: camera, picture, lens, shoot, portrait
Bookmark: page, read, place, paper, browser
Escalator: stairs, moving, mall, up, step
Crocodile: teeth, river, reptile, green, jaws
Sunburn: skin, red, beach, cream, hot
Bakery: bread, cake, oven, flour, shop
Goalkeeper: football, net, save, gloves, score
Orchestra: music, conductor, violin, instruments, concert
Submarine: underwater, periscope, navy, yellow, dive
Trampoline: jump, bounce, garden, springs, high
Yawn: tired, mouth, sleep, bored, open
Knitting: wool, needles, scarf, grandmother, yarn
Allergy: sneeze, pollen, nuts, reaction, itchy
Babysitter: child, parents, evening, look after, teenager
Snooze: alarm, button, sleep, morning, minutes
Moustache: face, hair, lip, shave, beard
Parachute: plane, jump, fall, open, sky
Password: secret, login, computer, forget, type
Picnic: basket, blanket, park, food, outside
Robot: machine, metal, human, program, artificial
Sneeze: nose, bless, cold, tissue, loud
Tunnel: train, dark, underground, mountain, through
Volcano: lava, mountain, erupt, ash, hot
Whisper: quiet, speak, secret, ear, voice
Astronaut: space, moon, suit, rocket, float
Headphones: ears, music, listen, sound, wear
Compost: garden, waste, soil, rot, food
Tightrope: walk, circus, balance, wire, fall
Souvenir: holiday, buy, remember, shop, gift
Thunder: lightning, storm, loud, sky, rain
Vending machine: coins, snack, drink, button, buy
Skeleton: bones, body, skull, Halloween, inside
Wi-Fi: internet, password, router, wireless, connect
Origami: paper, fold, Japan, crane, art
Marathon: run, long, race, kilometres, Greece
Dinosaur: extinct, fossil, T. rex, Jurassic, big
Coffee: drink, bean, morning, caffeine, cup
Lost property: found, forget, office, umbrella, missing
Autograph: sign, famous, name, pen, celebrity
Mosquito: bite, blood, itch, buzz, malaria
Fridge: cold, food, kitchen, door, milk
`;

const SCIENCE = `
Black hole: gravity, light, dense, horizon, star
Supernova: star, explode, bright, death, remnant
Exoplanet: star, orbit, transit, Kepler, world
Telescope: lens, sky, look, mirror, Hubble
Comet: tail, ice, Halley, orbit, dust
Nebula: gas, cloud, star, dust, Orion
Eclipse: Sun, Moon, shadow, block, total
Neutron star: dense, pulsar, collapse, small, supernova
Pulsar: neutron, spin, radio, beam, lighthouse
Quasar: galaxy, bright, black hole, distant, radio
Galaxy: Milky Way, stars, spiral, Andromeda, billions
Asteroid: rock, belt, Jupiter, dinosaurs, impact
Meteor: shooting, star, burn, sky, atmosphere
Redshift: Doppler, wavelength, expand, Hubble, galaxy
Big Bang: universe, beginning, expand, explosion, theory
Light year: distance, far, travel, time, star
Constellation: stars, pattern, Orion, sky, zodiac
Saturn: rings, planet, Titan, gas, sixth
Mars: red, planet, rover, fourth, neighbour
Pluto: dwarf, planet, demoted, small, ninth
Venus: planet, hot, second, love, morning
Sunspot: dark, surface, magnetic, cool, cycle
Aurora: lights, north, sky, green, polar
Solar wind: Sun, particles, magnetic, plasma, stream
Red giant: star, big, Sun, expand, old
White dwarf: star, small, dead, core, Chandrasekhar
Parallax: distance, angle, star, shift, eye
Habitable zone: water, planet, life, temperature, Goldilocks
Wormhole: tunnel, shortcut, spacetime, travel, bridge
Gravitational wave: LIGO, ripple, spacetime, merger, black hole
Photosynthesis: plant, light, leaf, oxygen, green
Atmosphere: air, gas, Earth, layer, breathe
Greenhouse effect: warm, gas, carbon, climate, glass
Photon: light, particle, packet, wave, massless
Electron: negative, charge, atom, orbit, particle
Proton: positive, charge, nucleus, particle, hydrogen
Neutrino: particle, massless, ghost, Sun, detect
Higgs boson: particle, mass, CERN, God, field
Antimatter: positron, opposite, annihilate, particle, charge
Quark: up, strange, proton, flavour, particle
Quantum: small, physics, mechanics, discrete, leap
Entanglement: spooky, particles, distance, quantum, pair
Superposition: both, states, quantum, cat, same time
Schrödinger's cat: box, alive, dead, animal, quantum
Uncertainty principle: Heisenberg, position, momentum, know, quantum
Relativity: Einstein, time, speed, light, theory
Time dilation: slow, clock, speed, relativity, twin
Gravity: fall, Newton, apple, force, mass
Friction: rub, surface, slide, force, heat
Inertia: rest, motion, Newton, mass, resist
Momentum: mass, velocity, conserve, moving, collision
Entropy: disorder, heat, second, thermodynamics, increase
Absolute zero: cold, Kelvin, temperature, lowest, atoms
Magnet: pole, attract, iron, north, fridge
Laser: beam, light, pointer, red, focused
Prism: light, rainbow, glass, triangle, split
Spectrum: colours, light, rainbow, range, wavelength
Doppler effect: siren, frequency, sound, moving, shift
Resonance: frequency, vibrate, swing, bridge, amplitude
Pendulum: swing, clock, string, back, Foucault
Superconductor: resistance, cold, zero, current, magnet
Semiconductor: silicon, chip, transistor, conduct, electronics
Radioactivity: decay, Curie, uranium, Geiger, nuclear
Half-life: decay, radioactive, time, carbon, fifty percent
Nuclear fusion: Sun, hydrogen, helium, energy, combine
Nuclear fission: split, uranium, bomb, reactor, atom
Isotope: neutrons, element, carbon, mass, same
Periodic table: elements, Mendeleev, chemistry, rows, atomic
Plasma: state, matter, gas, ionised, hot
Vacuum: empty, air, cleaner, nothing, space
Pi: circle, three, number, circumference, irrational
Infinity: endless, number, forever, eight, biggest
Prime number: divide, two, one, itself, factor
Fibonacci: sequence, spiral, add, rabbits, golden
Fractal: pattern, repeat, Mandelbrot, zoom, similar
Pythagoras: triangle, theorem, square, hypotenuse, right
Probability: chance, dice, likely, percent, random
Derivative: rate, change, slope, calculus, function
Integral: area, curve, calculus, sum, under
Matrix: rows, columns, numbers, film, multiply
Vector: arrow, direction, magnitude, length, force
Logarithm: exponent, base, power, inverse, ten
DNA: genes, helix, double, cell, inherit
Virus: sick, infect, computer, vaccine, spread
Evolution: Darwin, species, natural selection, monkeys, change
Microscope: small, lens, look, cells, zoom
Thermometer: temperature, mercury, fever, measure, hot
Simulation: computer, model, run, real, code
Error bar: uncertainty, graph, data, plot, line
Peer review: paper, journal, referee, publish, comments
`;

const parse = (text) => text.trim().split('\n').map((line) => {
  const [word, ban] = line.split(': ');
  return { word, ban: ban.split(', ') };
});

export const packs = { everyday: parse(EVERYDAY), science: parse(SCIENCE) };
packs.mixed = [...packs.everyday, ...packs.science];

const USED = 'gamenight.dark-matter.used';

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// A deck of 40 cards, avoiding words this screen has drawn before until the
// pack runs out.
export function drawDeck(pack) {
  const used = new Set(JSON.parse(localStorage.getItem(USED) ?? '[]'));
  let fresh = packs[pack].filter((c) => !used.has(c.word));
  if (fresh.length < 40) {
    packs[pack].forEach((c) => used.delete(c.word));
    fresh = [...packs[pack]];
  }
  const deck = shuffle(fresh).slice(0, 40);
  deck.forEach((c) => used.add(c.word));
  localStorage.setItem(USED, JSON.stringify([...used]));
  return deck;
}
