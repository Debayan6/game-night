// Single words of at most 10 letters, so they fit on a phone. Words with more
// than one meaning make the best clues.
const EVERYDAY = `
actor agent album alley anchor angel ankle apple apron arch army arrow artist attic baby back bacon badge
bagel bait baker balcony ball ballet balloon band bandage bank banner bark barn barrel basket bat bath battery
beach bean bear beard bed bee bell bench berry bike bill bird biscuit blanket block board boat bomb bone book
boot border bottle bow bowl box boxer brain branch bread breakfast brick bride bridge broom brush bubble
bucket bus butter button cabin cable cage cake calendar camel camera camp candle canvas cap captain car card
carpet carrot castle cat cave cellar chain chair chalk cheese chef cherry chest chicken chimney chocolate
church cinema circus clock cloud clown club coach coat coffee coin cold collar comb compass cook cookie copper
corner cotton cow crab cradle crane cream cricket cross crown cup curtain cushion dance date day deck desert
desk diary dice dinner doctor dog doll donkey door doughnut dragon drawer dream dress driver drum duck dust
eagle ear egg elbow elephant engine envelope exam eye face fair fan farm fashion feather fence ferry finger
fire fish flag flat flood floor flower flute fly fog foot football forest fork fountain fox frog fruit game
garden garlic gate ghost giraffe glass glove glue goat gold grass guard guest guide guitar hair ham hammer
hand harbour hat heart helmet hero holiday home honey hook horn horse hospital hotel ice island ivory jacket
jam jelly joke judge juice jump jungle kettle key king kiss kitchen kite knee knife knight knot ladder lake
lamb lamp lantern leaf leather leg lemon letter lift line lion lip lock luck lunch machine magic magnet mail
mango map maple marble market mask match medal milk mind mine mirror money monkey mountain mouse mouth movie
mug museum mushroom music nail neck needle nest net night noise nose note nurse nut office oil onion orange
oven owl paddle paint palace paper parade park parrot party pasta path pen pencil pepper phone piano picnic
picture pie pig pillow pilot pipe pirate pizza plane plant plate play plug pocket pool post potato present
prince prison puppet purse puzzle queen quilt rabbit racket rain rat ribbon river road robot rock roof room
rope rose rubber rug ruler saddle sail salt sand sandwich sauce scarf school sea seat secret shadow shark
sheep sheet shell ship shirt shoe shop shoulder shower silk sister skirt sleep slipper smile smoke snail snake
snow soap sock sofa soldier song soup spider spoon spot spring spy stable stair stamp statue stick stone storm
straw street sugar suit summer swan swing table tailor tap tape tea teacher teapot tent thief thumb ticket tie
tiger time toast tooth towel tower toy track train trap tree trick truck trumpet trunk tunnel turkey turtle
umbrella uncle vase village violin wagon wall wallet watch water wedding week whale wheel whistle wind window
wine wing winter witch wolf wood wool work worm zebra zipper
`;
const SCIENCE = `
acid alloy amplifier atom axis beam bond carbon catalyst cell charge circuit clone cluster coil comet
core crater crystal current cycle decay density diode dish dwarf eclipse element energy enzyme field
filter flare flux force fossil frequency fusion galaxy gas gene giant graph gravity halo helium horizon
impact iron isotope jet laser lens limit matrix mercury meteor model moon neutron node nova nucleus
orbit oxygen particle phase photon pixel planet plasma plot pole prism probe proof pulse radar ray
ring root rover sample satellite scale sensor shift shuttle signal silicon solution spectrum spin
square star static sun tail telescope theory tide transit vacuum vector virus wave zero zenith
`;

const parse = (text) => text.trim().split(/\s+/).map((word) => word[0].toUpperCase() + word.slice(1));
export const packs = { everyday: parse(EVERYDAY), science: parse(SCIENCE) };
// Mixed is everyday words plus the science words that everybody knows.
const FAMILIAR = parse(`atom cell charge circuit crystal current dish field fossil giant iron laser lens mercury model moon planet plot pole ring root satellite scale signal square star sun telescope tide virus wave zero`);
packs.mixed = [...packs.everyday, ...FAMILIAR];
