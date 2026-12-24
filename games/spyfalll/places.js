// Place: jobs people have there. Add a line to add a place.
const TEXT = `
Observatory: astronomer, telescope operator, student, cleaner, tour guide, journalist, night guard
Rocket launch site: mission controller, engineer, astronaut, photographer, weather officer, security guard, fuel technician
Research lab: professor, PhD student, lab technician, safety inspector, visitor, intern, supplier
Antarctic base: glaciologist, cook, doctor, pilot, mechanic, radio operator, wildlife photographer
Physics lecture hall: lecturer, front-row student, sleeping student, latecomer, technician, visiting parent, teaching assistant
Desert camp: guide, camel driver, geologist, cook, lost tourist, stargazer, tent maker
Night train: conductor, driver, snoring passenger, ticket dodger, cook, thief, tourist
Lighthouse: keeper, painter, ship inspector, visitor, bird watcher, repair worker, writer
Wedding: bride, groom, photographer, uninvited guest, caterer, band singer, proud uncle
Zoo: vet, keeper, ice cream seller, school child, penguin feeder, teacher, gardener
Aquarium: diver, biologist, ticket seller, tourist, tank cleaner, dolphin trainer, child
Cinema: projectionist, popcorn seller, film critic, couple on a date, usher, noisy teenager, cleaner
Airport: pilot, security officer, late passenger, baggage handler, customs officer, shop assistant, taxi driver
Hospital: surgeon, nurse, patient, visitor, pharmacist, ambulance driver, receptionist
Fishing boat: captain, cook, net mender, seasick beginner, fisherman, smuggler, inspector
Museum: curator, guard, art thief, guide, restorer, bored teenager, donor
Football stadium: goalkeeper, referee, coach, fan, commentator, snack seller, team doctor
Bakery: baker, apprentice, customer, delivery driver, cake decorator, health inspector, owner
Ski resort: instructor, beginner, lift operator, rescue worker, hotel guest, snowboarder, waiter
Theatre: actor, understudy, director, costume maker, prompter, critic, lighting technician
Castle: king, cook, knight, jester, prisoner, blacksmith, messenger
Newspaper office: editor, reporter, cartoonist, photographer, intern, printer, angry reader
Swimming pool: lifeguard, swimming teacher, diver, toddler, cleaner, champion, ticket seller
Street market: fruit seller, pickpocket, tourist, bargain hunter, street musician, police officer, tea seller
Game show: host, contestant, camera operator, audience member, producer, make-up artist, last week’s winner
Vineyard: owner, grape picker, wine taster, tour guide, bottle maker, truck driver, accountant
`;
export const places = TEXT.trim().split('\n').map((line) => {
  const [name, jobs] = line.split(': ');
  return { name, jobs: jobs.split(', ') };
});
