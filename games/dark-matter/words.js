import { drawFresh } from '../../js/deck.js';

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
Pizza: cheese, Italy, slice, topping, oven
Chocolate: sweet, brown, cocoa, bar, milk
Ice cream: cold, cone, scoop, vanilla, summer
Hamburger: beef, bun, fries, McDonald's, patty
Spaghetti: pasta, Italy, long, sauce, noodles
Banana: yellow, fruit, monkey, peel, bunch
Egg: chicken, shell, yolk, breakfast, lay
Cheese: milk, mouse, yellow, cow, holes
Watermelon: green, red, seeds, summer, fruit
Onion: cry, layers, chop, smell, vegetable
Chilli: hot, spicy, red, pepper, mouth
Cookie: biscuit, chocolate, bake, jar, dough
Tea: drink, cup, bag, hot, leaves
Salad: green, lettuce, healthy, bowl, dressing
Soup: spoon, bowl, hot, liquid, starter
Chopsticks: eat, China, wood, two, sushi
Spoon: fork, knife, soup, stir, cutlery
Kettle: boil, water, tea, hot, kitchen
Microwave: heat, food, oven, minutes, beep
Toaster: bread, pop, breakfast, brown, slices
Restaurant: eat, waiter, menu, food, table
Waiter: restaurant, serve, tip, order, tray
Barbecue: grill, meat, outside, summer, charcoal
Leftovers: food, fridge, yesterday, eat, remaining
Diet: lose, weight, eat, healthy, calories
Elephant: trunk, big, grey, tusks, animal
Giraffe: neck, tall, Africa, spots, animal
Monkey: banana, climb, tree, tail, swing
Lion: king, mane, roar, jungle, cat
Cow: milk, farm, moo, grass, beef
Shark: teeth, sea, fin, attack, Jaws
Snake: long, poison, slither, hiss, legs
Butterfly: caterpillar, wings, flutter, insect, colourful
Parrot: bird, talk, repeat, pirate, colourful
Owl: night, bird, wise, eyes, hoot
Turtle: shell, slow, green, sea, ninja
Frog: green, jump, pond, croak, prince
Rabbit: ears, carrot, hop, hole, bunny
Puppy: dog, young, cute, bark, pet
Aquarium: fish, tank, glass, water, visit
Zoo: animals, cage, visit, lion, tickets
Doctor: hospital, sick, medicine, nurse, patient
Firefighter: burn, truck, hose, ladder, rescue
Teacher: school, class, students, learn, lesson
Pilot: plane, fly, captain, cockpit, airport
Chef: cook, kitchen, restaurant, food, hat
Barber: hair, cut, shave, scissors, beard
Plumber: pipes, water, leak, toilet, fix
Farmer: animals, field, tractor, crops, cows
Judge: court, law, guilty, wig, decide
Lifeguard: swim, pool, beach, save, drown
Clown: circus, funny, red, nose, makeup
Spy: secret, agent, Bond, undercover, watch
Queen: king, crown, royal, England, woman
Boss: work, job, manager, office, charge
Neighbour: next, door, house, live, street
Grandmother: old, mum, family, knit, parent
Twins: two, same, identical, born, brother
Baby: small, cry, born, nappy, child
Hospital: doctor, sick, nurse, ambulance, bed
Airport: plane, fly, luggage, terminal, passport
Supermarket: food, buy, trolley, shop, aisle
Cinema: film, screen, popcorn, watch, tickets
Museum: old, art, history, visit, exhibits
Beach: sand, sea, sun, swim, towel
Swimming pool: water, dive, chlorine, lanes, wet
Playground: children, swing, slide, park, school
Prison: jail, crime, locked, cell, guard
Hotel: stay, room, night, reception, holiday
Castle: king, old, moat, tower, knight
Bridge: river, cross, over, London, water
Taxi: car, driver, yellow, fare, ride
Train: tracks, station, travel, carriage, tickets
Ambulance: hospital, siren, emergency, sick, vehicle
Motorbike: two, wheels, helmet, ride, fast
Helicopter: fly, blades, pilot, spin, air
Traffic jam: cars, stuck, road, slow, wait
Map: directions, find, country, paper, Google
Tent: camp, sleep, outside, poles, zip
Camera: photo, picture, lens, take, film
Television: watch, screen, remote, programme, channel
Remote control: TV, buttons, channel, batteries, sofa
Newspaper: read, daily, print, headline, journalist
Telephone: call, ring, speak, number, mobile
Selfie: photo, phone, yourself, camera, stick
Email: send, computer, message, inbox, address
Keyboard: type, letters, computer, piano, fingers
Battery: charge, power, phone, empty, energy
Video game: play, console, controller, screen, PlayStation
Emoji: smiley, face, text, phone, yellow
Washing machine: clothes, clean, spin, laundry, dirty
Vacuum cleaner: dust, floor, carpet, suck, noise
Scissors: cut, paper, rock, sharp, hair
Pencil: write, draw, lead, sharpen, wood
Glasses: eyes, see, wear, read, lenses
Watch: time, wrist, clock, look, wear
Key: lock, door, open, metal, lose
Candle: wax, light, flame, birthday, burn
Blanket: bed, warm, cover, sleep, cold
Sofa: sit, couch, living room, cushions, comfortable
Carpet: floor, rug, magic, soft, red
Curtain: window, close, pull, theatre, fabric
Bathtub: water, wash, bubbles, shower, duck
Shampoo: hair, wash, shower, bottle, bubbles
Perfume: smell, spray, bottle, nice, wear
Lipstick: makeup, mouth, red, kiss, wear
High heels: shoes, women, tall, walk, feet
Socks: feet, shoes, pair, wear, lost
Pyjamas: sleep, bed, wear, night, clothes
Umpire: referee, cricket, tennis, decide, rules
Football: kick, goal, pitch, team, World Cup
Cricket: bat, ball, wicket, insect, runs
Tennis: racket, ball, net, Wimbledon, court
Basketball: hoop, tall, bounce, dunk, NBA
Golf: hole, club, ball, green, Tiger Woods
Bowling: pins, strike, ball, lane, shoes
Swimming: water, pool, stroke, float, goggles
Yoga: stretch, mat, pose, relax, breathe
Skiing: snow, mountain, slope, poles, winter
Surfing: wave, board, sea, beach, internet
Olympics: rings, gold, sport, medal, four years
Medal: gold, win, silver, neck, Olympics
Dancing: music, move, feet, club, partner
Guitar: strings, play, rock, music, instrument
Drums: sticks, beat, hit, band, loud
Concert: music, live, band, stage, tickets
Theatre: stage, actor, play, curtain, watch
Joke: laugh, funny, tell, humour, punchline
Rainbow: colours, arch, sky, seven, gold
Snow: white, cold, winter, flakes, fall
Island: water, desert, sea, beach, surrounded
Desert: sand, hot, camel, dry, Sahara
Jungle: trees, animals, Tarzan, rain, forest
Halloween: costume, pumpkin, October, trick, scary
Santa Claus: Christmas, presents, beard, red, reindeer
Holiday: travel, relax, summer, work, beach
Honeymoon: wedding, couple, trip, after, romantic
First date: dinner, nervous, meet, romantic, couple
Kiss: lips, love, mouth, cheek, romantic
Hug: arms, squeeze, friend, love, around
Nightmare: dream, sleep, scary, bad, wake
Snoring: sleep, loud, nose, noise, night
Headache: pain, tablet, hurt, brain, aspirin
Hangover: drink, alcohol, morning, headache, party
Diary: secret, write, day, book, private
Lottery: win, numbers, money, ticket, lucky
Monopoly: board, game, money, property, dice
Hide-and-seek: find, count, game, children, look
Zombie: dead, brains, walk, bite, film
Dragon: fire, wings, myth, breathe, green
Mermaid: fish, tail, sea, woman, Ariel
Superhero: cape, save, powers, Batman, mask
Bank robbery: money, steal, mask, gun, police
Secret: tell, hide, whisper, nobody, know
Promise: keep, break, swear, word, pinky
Lie: truth, false, tell, Pinocchio, dishonest
Dream: sleep, night, imagine, wish, bed
Wish: want, genie, star, hope, birthday
Luck: chance, clover, thirteen, good, bad
Surprise: party, unexpected, shock, gift, sudden
Mistake: wrong, error, fix, oops, learn
Excuse: reason, late, sorry, dog, homework
Rumour: gossip, spread, hear, true, talk
Argument: fight, shout, disagree, angry, couple
Compliment: nice, say, praise, thank, flattering
Advice: help, give, tell, suggest, problem
Friend: best, like, buddy, know, enemy
Stranger: unknown, person, danger, meet, talk
Enemy: hate, friend, fight, against, opponent
Hero: brave, save, villain, cape, rescue
Coward: scared, brave, run, chicken, afraid
Genius: clever, smart, Einstein, brain, IQ
Celebrity: famous, star, film, fans, red carpet
Jealous: envy, green, want, partner, feeling
Lazy: work, sofa, tired, nothing, couch potato
Nervous: anxious, exam, sweat, worried, calm
Angry: mad, red, shout, furious, temper
Shy: quiet, talk, timid, blush, confident
Proud: lion, achievement, happy, feel, parents
Bored: nothing, dull, interesting, yawn, tired
Lonely: alone, friends, sad, single, nobody
Hungry: food, eat, stomach, starving, full
Thirsty: drink, water, dry, mouth, desert
Clumsy: fall, drop, trip, careful, awkward
Greedy: more, want, money, selfish, share
Stubborn: mule, change, mind, refuse, no
Polite: please, thank, manners, rude, kind
Brave: courage, afraid, hero, scared, lion
Curious: cat, ask, wonder, questions, know
Expensive: money, cost, cheap, price, much
Broken: fix, repair, glass, heart, smash
Empty: full, nothing, inside, glass, space
Heavy: weight, light, lift, metal, kilos
Slippery: wet, ice, fall, soap, floor
Invisible: see, ghost, hidden, cloak, transparent
Famous: known, celebrity, star, everyone, popular
Borrow: lend, return, take, book, money
Steal: thief, take, rob, money, crime
Hide: seek, find, behind, see, secret
Chase: run, catch, after, police, follow
Climb: mountain, up, tree, ladder, rope
Whistle: lips, blow, sound, referee, tune
Tickle: laugh, feet, feather, touch, fingers
Scratch: itch, nails, cat, back, skin
Apologise: sorry, say, wrong, forgive, mistake
Forget: remember, memory, mind, lose, birthday
Guess: answer, know, try, right, maybe
Cheat: exam, copy, rules, partner, unfair
Flirt: wink, like, smile, date, chat
Complain: moan, unhappy, customer, bad, service
Celebrate: party, birthday, happy, champagne, win
Gossip: talk, rumour, people, secrets, neighbours
Bargain: cheap, price, sale, deal, haggle
Shopping: buy, mall, clothes, bags, money
Cooking: kitchen, food, chef, recipe, make
Cleaning: dirty, tidy, house, dust, mop
Gardening: plants, flowers, dig, outside, grow
Driving: car, wheel, road, licence, steer
Fishing: rod, catch, boat, bait, hook
Camping: tent, sleep, outside, woods, fire
Painting: brush, art, picture, colour, wall
Interview: job, questions, nervous, suit, answer
Exam: test, school, pass, study, fail
Meeting: work, office, talk, boss, Zoom
Weekend: Saturday, Sunday, days, relax, Friday
Monday: week, first, work, Sunday, Tuesday
Midnight: twelve, clock, late, Cinderella, dark
Yesterday: tomorrow, before, today, past, Beatles
Salary: money, job, month, paid, earn
Tax: money, government, pay, income, percent
Discount: price, sale, cheap, percent, off
Receipt: buy, paper, shop, proof, refund
Rent: flat, pay, month, landlord, house
Traffic: cars, road, jam, busy, light
Accident: crash, car, purpose, mistake, happen
Emergency: urgent, call, ambulance, police, exit
Shortcut: quick, way, route, faster, keyboard
Nickname: call, short, friends, real, given
Tradition: culture, old, family, custom, every year
Competition: win, prize, against, race, enter
Revenge: back, sweet, payback, angry, hurt
Freedom: liberty, prison, choose, America, bird
Silence: quiet, noise, sound, hear, library
Shadow: dark, light, follow, sun, Peter Pan
Smile: happy, teeth, face, mouth, photo
Fashion: clothes, style, trend, model, Paris
Fever: hot, temperature, sick, thermometer, dance
Happy: sad, smile, joy, birthday, feeling
Scared: afraid, fear, horror, ghost, frightened
Tired: sleep, exhausted, yawn, energy, rest
Confused: understand, puzzled, lost, clear, question
Embarrassed: red, blush, shame, awkward, public
Excited: happy, wait, thrilled, looking forward, jump
Disappointed: sad, expect, let down, hope, unhappy
Grateful: thank, appreciate, gift, thankful, feel
Guilty: innocent, court, crime, feel, blame
Selfish: share, mean, greedy, others, only
Generous: give, share, kind, money, mean
Patient: wait, doctor, hospital, calm, long
Honest: truth, lie, trust, sincere, open
Spoilt: child, brat, milk, parents, rich
Messy: tidy, clean, room, dirty, untidy
Noisy: loud, quiet, sound, neighbours, music
Dangerous: safe, risk, careful, hurt, warning
Delicious: tasty, food, yummy, eat, good
Disgusting: gross, horrible, smell, taste, nasty
Fragile: break, glass, careful, delicate, parcel
Sticky: glue, honey, tape, fingers, sweet
Fluffy: soft, cloud, rabbit, fur, pillow
Crowded: people, busy, full, train, space
Haunted: ghost, house, spooky, scary, old
Magic: wand, trick, spell, rabbit, Harry Potter
Ordinary: normal, special, usual, common, boring
Perfect: best, flaw, ten, mistake, nobody
Impossible: can't, hard, mission, difficult, never
Popular: like, famous, everyone, school, well known
Lucky: chance, win, thirteen, charm, fortune
Whine: complain, dog, child, annoying, moan
Laugh: funny, joke, smile, giggle, sound
Cry: tears, sad, baby, eyes, tissue
Scream: loud, shout, scared, yell, horror
Argue: fight, disagree, shout, row, debate
Pretend: fake, act, real, imagine, children
Imitate: copy, same, impression, mimic, parrot
Interrupt: talk, speak, stop, rude, middle
Explain: tell, understand, teach, describe, meaning
Persuade: convince, change, mind, talk, agree
Decide: choose, pick, mind, option, make
Remember: forget, memory, think, past, remind
Concentrate: focus, think, attention, study, distracted
Procrastinate: later, delay, tomorrow, lazy, homework
Exaggerate: more, bigger, truth, lie, story
Translate: language, English, words, Google, meaning
Practise: perfect, again, better, learn, piano
Repeat: again, say, same, twice, once more
Wander: walk, lost, aimless, around, roam
Stumble: trip, fall, walk, feet, nearly
Sneak: quiet, creep, tiptoe, secretly, caught
Squeeze: press, lemon, tight, hug, toothpaste
Throw: catch, ball, toss, hand, away
Catch: ball, throw, fish, cold, hands
Kick: ball, foot, leg, penalty, karate
Push: pull, door, shove, button, press
Knock: door, hand, who's there, joke, wood
Wrap: present, paper, tape, cover, tortilla
Iron: clothes, hot, flat, steam, shirt
Hitchhike: thumb, road, ride, lift, stranger
Eavesdrop: listen, secretly, hear, conversation, door
Babble: talk, baby, nonsense, brook, words
Wink: eye, one, close, flirt, blink
Blink: eyes, close, fast, open, wink
Clap: hands, applause, noise, audience, sound
Point: finger, direction, score, sharp, show
Bow: arrow, bend, tie, ribbon, actor
Burp: mouth, gas, fizzy, rude, noise
Sweat: hot, exercise, wet, gym, body
Shiver: cold, shake, tremble, winter, freezing
Chew: gum, teeth, food, mouth, swallow
Swallow: throat, food, bird, pill, chew
Snack: small, crisps, between, meal, eat
Breakfast: morning, meal, eggs, cereal, first
Recipe: cook, ingredients, follow, food, book
Hot dog: sausage, bun, mustard, ketchup, stand
Chewing gum: mint, bubble, stick, mouth, shoe
Fortune cookie: Chinese, paper, inside, future, message
Mango: fruit, orange, summer, sweet, juicy
Curry: spicy, India, rice, sauce, hot
Noodles: long, soup, China, instant, slurp
Ketchup: tomato, red, sauce, chips, bottle
Doughnut: hole, sugar, round, police, jam
Hot chocolate: drink, winter, marshmallows, mug, warm
Mother: dad, parent, woman, child, family
Uncle: aunt, brother, family, cousin, man
Cousin: uncle, aunt, family, relative, related
Teenager: young, rebel, thirteen, school, moody
Roommate: live, share, flat, together, university
Tourist: travel, camera, visit, map, holiday
Thief: steal, rob, crime, police, burglar
Baker: bread, cake, oven, early, flour
Nurse: hospital, doctor, sick, care, uniform
Lawyer: court, client, judge, suit, defend
Politician: vote, government, party, president, promise
King: queen, crown, throne, royal, chess
Princess: king, castle, crown, frog, Disney
Witch: broom, black, hat, spell, cauldron
Wizard: magic, wand, beard, hat, Harry Potter
Giant: big, tall, huge, beanstalk, small
Fairy tale: once upon a time, princess, story, children, happily
Tooth fairy: money, pillow, child, lose, coin
Fire alarm: smoke, loud, building, drill, evacuate
Doorbell: ring, house, press, visitor, ding dong
Garage: car, park, house, door, repair
Attic: roof, top, house, old, boxes
Garden: flowers, grass, plants, outside, grow
Kitchen: cook, food, room, oven, sink
Bedroom: sleep, house, night, pillow, wardrobe
Office: work, desk, computer, boss, building
Farm: animals, cows, tractor, barn, crops
Bank: money, account, rob, river, cash
Post office: letters, stamps, parcel, mail, send
Petrol station: car, fuel, fill, pump, oil
Bus stop: wait, ride, driver, road, late
Roundabout: cars, circle, road, turn, junction
Theme park: rides, roller coaster, Disneyland, queue, fun
Roller coaster: ride, fast, loop, scream, up
Ferry: boat, water, cars, cross, passengers
Rocket: space, launch, fly, moon, NASA
Aeroplane: fly, sky, wings, pilot, airport
Boat: water, sail, sea, row, ship
Skateboard: wheels, ramp, Tony Hawk, trick, ride
Seat belt: car, safety, click, wear, strap
Handbag: carry, woman, purse, shoulder, leather
Backpack: carry, school, shoulders, straps, hiking
Sunglasses: eyes, dark, summer, wear, bright
Raincoat: wet, wear, yellow, jacket, waterproof
Necklace: jewellery, wear, gold, throat, pearls
Button: shirt, press, push, sew, hole
Pocket: trousers, hand, money, jacket, inside
Zip: trousers, jacket, close, teeth, up
Towel: dry, bath, beach, wet, shower
Soap: wash, hands, bubbles, clean, opera
Toilet paper: roll, bathroom, wipe, white, soft
Hammer: nail, hit, tool, Thor, wood
Glue: stick, paper, together, craft, tape
Rope: tie, knot, pull, climb, long
Bucket: water, spade, carry, mop, beach
Torch: light, dark, battery, camping, shine
Magazine: read, pages, fashion, monthly, cover
Dictionary: words, book, meaning, look up, alphabet
Letter: write, envelope, stamp, alphabet, post
Calendar: days, months, year, date, wall
Homesick: miss, family, away, sad, travel
Love: heart, like, hate, Valentine, romantic
Growing up: older, child, adult, age, taller
Old age: young, wrinkles, grey, retired, years
Childhood: young, adult, kid, memories, early
Good night: bed, sleep, say, kiss, morning
New Year: January, midnight, resolution, fireworks, December
Christmas: tree, December, presents, Santa, holiday
Valentine's Day: February, love, hearts, roses, romantic
Summer: hot, season, winter, sun, June
Winter: cold, snow, season, summer, December
Storm: thunder, rain, wind, lightning, weather
Fog: see, mist, weather, thick, cloud
Wind: blow, air, weather, kite, strong
Dice: roll, six, numbers, board, throw
Playing cards: deck, ace, poker, shuffle, king
Hopscotch: jump, chalk, squares, playground, numbers
Tug of war: rope, pull, teams, strong, game
Arm wrestling: strong, table, hands, win, muscles
Pillow fight: feathers, bed, hit, sleepover, soft
Bad hair day: messy, brush, hat, morning, mirror
Small talk: weather, polite, chat, conversation, stranger
Deadline: time, late, finish, work, date
Traffic warden: parking, ticket, fine, car, uniform
Spelling: letters, words, bee, write, correct
Handwriting: pen, paper, letters, neat, doctor
Accent: speak, voice, country, sound, foreign
Language: speak, English, words, foreign, learn
Opinion: think, view, fact, agree, believe
Memory: remember, forget, past, brain, elephant
Imagination: think, creative, mind, picture, pretend
Personality: character, individual, type, who, traits
Reputation: people, think, good, bad, known
Responsibility: duty, job, adult, power, care
Adventure: exciting, travel, explore, story, journey
Journey: travel, trip, long, road, start
Blind date: meet, romantic, stranger, dinner, set up
Déjà vu: again, before, French, feeling, happened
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
Semiconductor: silicon, chip, transistor, computer, electronics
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
// Mixed is everyday words plus the few science cards that everybody knows.
const FAMILIAR = ['Telescope', 'Mars', 'Gravity', 'Magnet', 'Laser', 'DNA', 'Virus', 'Microscope', 'Thermometer', 'Evolution', 'Infinity', 'Probability'];
packs.mixed = [...packs.everyday, ...packs.science.filter((card) => FAMILIAR.includes(card.word))];

export const drawDeck = (pack) => drawFresh('dark-matter', packs[pack], 40, (card) => card.word);
