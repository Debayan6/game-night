// Keeps every element with data-ends="<time>" counting down in shared time.
export const showTime = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return s < 100 ? String(s) : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
export function runClocks(now) {
  setInterval(() => {
    for (const el of document.querySelectorAll('[data-ends]')) {
      const left = Number(el.dataset.ends) - now();
      el.classList.toggle('low', left <= 10_000);
      const text = showTime(left);
      if (el.textContent !== text) el.textContent = text;
    }
  }, 100);
}

// A countdown element that shows the right time from the first frame.
export function clock(endsAt, now, cls = 'clock') {
  const el = document.createElement('span');
  el.className = cls;
  el.dataset.ends = endsAt;
  el.textContent = showTime(endsAt - now());
  return el;
}
