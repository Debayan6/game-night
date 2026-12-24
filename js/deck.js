// Draw `count` random items, avoiding ones this screen has used before until
// too few are left. `key` names the memory; `id` gives an item's unique text.
export function drawFresh(key, items, count, id = (item) => item) {
  const store = `gamenight.${key}.used`;
  const used = new Set(JSON.parse(localStorage.getItem(store) ?? '[]'));
  let pool = items.filter((item) => !used.has(id(item)));
  if (pool.length < count) {
    items.forEach((item) => used.delete(id(item)));
    pool = [...items];
  }
  const drawn = shuffle(pool).slice(0, count);
  drawn.forEach((item) => used.add(id(item)));
  localStorage.setItem(store, JSON.stringify([...used]));
  return drawn;
}

export function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
