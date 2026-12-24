// The two sections of the menu are the two-body and the three-body problem.
// Both are really integrated here (G = m = 1, leapfrog).
const COLORS = ['#ff9a5c', '#8cc8ff', '#ffe08a'];

const SYSTEMS = {
  // Equal masses on eccentric ellipses about their common centre.
  two: () => ({ span: 1.25, dt: 0.004, trail: 260, bodies: [
    { x: 1, y: 0, vx: 0, vy: 0.36 },
    { x: -1, y: 0, vx: 0, vy: -0.36 },
  ] }),
  // The figure-eight solution of Chenciner and Montgomery (2000).
  three: () => ({ span: 1.3, dt: 0.004, trail: 150, bodies: [
    { x: -0.97000436, y: 0.24308753, vx: 0.466203685, vy: 0.43236573 },
    { x: 0.97000436, y: -0.24308753, vx: 0.466203685, vy: 0.43236573 },
    { x: 0, y: 0, vx: -0.93240737, vy: -0.86473146 },
  ] }),
};

function accelerate(bodies) {
  for (const a of bodies) {
    a.ax = 0; a.ay = 0;
    for (const b of bodies) {
      if (a === b) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const r3 = (dx * dx + dy * dy) ** 1.5;
      a.ax += dx / r3; a.ay += dy / r3;
    }
  }
}

function step(bodies, dt) {
  for (const b of bodies) { b.vx += b.ax * dt / 2; b.vy += b.ay * dt / 2; b.x += b.vx * dt; b.y += b.vy * dt; }
  accelerate(bodies);
  for (const b of bodies) { b.vx += b.ax * dt / 2; b.vy += b.ay * dt / 2; }
}

export function orbitCanvas(kind) {
  const canvas = document.createElement('canvas');
  canvas.className = 'orbit';
  canvas.setAttribute('aria-hidden', 'true');
  const g = canvas.getContext('2d');
  const { bodies, span, dt, trail } = SYSTEMS[kind]();
  accelerate(bodies);
  const trails = bodies.map(() => []);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const advance = () => {
    for (let i = 0; i < 3; i++) step(bodies, dt);
    bodies.forEach((b, i) => { trails[i].push([b.x, b.y]); if (trails[i].length > trail) trails[i].shift(); });
  };
  for (let i = 0; i < trail; i++) advance();

  const draw = () => {
    const w = canvas.clientWidth, height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(w * ratio); canvas.height = Math.round(height * ratio);
    }
    const scale = Math.min(w / (2 * span), height / (kind === 'two' ? 1.5 : 1.1));
    const X = (x) => w / 2 + x * scale, Y = (y) => height / 2 - y * scale;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.clearRect(0, 0, w, height);
    g.lineCap = 'round';
    trails.forEach((points, i) => {
      g.strokeStyle = COLORS[i];
      for (let k = 2; k < points.length; k += 2) {
        const f = k / points.length;
        g.globalAlpha = f * f * 0.9;
        g.lineWidth = scale * 0.035 * f;
        g.beginPath();
        g.moveTo(X(points[k - 2][0]), Y(points[k - 2][1]));
        g.lineTo(X(points[k][0]), Y(points[k][1]));
        g.stroke();
      }
      g.globalAlpha = 1;
      g.fillStyle = COLORS[i];
      g.beginPath();
      g.arc(X(bodies[i].x), Y(bodies[i].y), scale * 0.065, 0, 7);
      g.fill();
    });
  };

  // Stops by itself once the canvas leaves the page.
  let last = 0;
  const frame = (t) => {
    if (!canvas.isConnected && last) return;
    if (canvas.isConnected) {
      if (t - last > 14) { advance(); draw(); last = t; }
      if (still) return;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  if (still) new ResizeObserver(draw).observe(canvas);
  return canvas;
}
