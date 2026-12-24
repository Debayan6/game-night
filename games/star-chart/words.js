// Single words of at most 10 letters, so they fit on a phone. Words with more
// than one meaning make the best clues.
const EVERYDAY = `
anchor apple arrow attic badge bagel balcony bandage barrel basket battery beard bell blanket boot
bottle branch bridge broom bubble bucket butter button cabin camel candle canvas carpet castle cellar
chain cherry chimney circus clown coach collar compass cookie copper corner cotton cradle crane crown
curtain cushion dragon drawer drum eagle engine envelope feather fence ferry finger flute fog forest
fork fountain garlic glove guitar hammer harbour helmet hook island ivory jacket jungle kettle kite
knot ladder lantern lemon letter lock magnet mango maple marble market mask medal mirror monkey mug
mushroom needle nest nurse oven owl paddle palace parade parrot pepper pillow pilot pirate plug pocket
potato puppet puzzle quilt rabbit racket ribbon river rope saddle sail salt scarf school shadow shell
shoulder slipper soap spoon spring stable stamp statue storm sugar swing tailor teapot thumb ticket
tiger toast tower trumpet turtle tunnel vase violin wagon wallet whale whistle window zipper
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
packs.mixed = [...packs.everyday, ...packs.science];
