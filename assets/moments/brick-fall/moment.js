/*
  brick-fall - the letters of one statement line drop from above the screen as terracotta
  bricks, each with its own clay tone, tilt and moment to fall, landing in order with a
  squash, a small rebound and a puff of masonry dust. Once the wall stands, scrolling on
  demolishes it: every brick breaks loose in its own time, drops with the pull of gravity
  and spins away, and scrolling back rebuilds it. A construction moment. Transform-only,
  so it runs on phones too.

    <section data-moment="brick-fall" data-moment-opts='{"stagger": 0.055}'>
      <h2 class="mo-bf__type">Bâtir, relier, assainir</h2>
      <p class="mo-bf__sub">One line under it.</p>
    </section>

  opts: stagger s between one brick and the next (0.055), spread of the first fall in
        rotation deg (9), sub selector (.mo-bf__sub).
*/
export const phone = true;

export default function (root, opts, lib) {
  const type = root.querySelector(opts.heading || '.mo-bf__type, h2, h1');
  if (!type) return {};
  root.classList.add('mo-bf');
  if (lib.reduced()) return {};

  const text = type.textContent;
  type.setAttribute('aria-label', text.trim());
  const words = text.split(/(\s+)/);            // keeps the spaces
  const frag = document.createDocumentFragment();
  const bricks = [];
  for (const piece of words) {
    if (!piece) continue;
    if (/^\s+$/.test(piece)) { frag.append(document.createTextNode(' ')); continue; }
    const w = document.createElement('span');
    w.className = 'mo-bf__w';
    w.setAttribute('aria-hidden', 'true');
    for (const ch of piece) {
      const b = document.createElement('span');
      b.className = 'mo-bf__b';
      const f = document.createElement('span');
      f.className = 'mo-bf__f';
      f.textContent = ch;
      const dust = document.createElement('span');
      dust.className = 'mo-bf__dust';
      for (let k = 0; k < 3; k++) {
        const p = document.createElement('i');
        p.style.left = (12 + k * 30 + Math.random() * 14) + '%';
        p.style.width = p.style.height = (0.1 + Math.random() * 0.12).toFixed(2) + 'em';
        dust.append(p);
      }
      b.append(f, dust);
      w.append(b);
      bricks.push(b);
    }
    frag.append(w);
  }
  type.textContent = '';
  type.append(frag);

  // each brick its own clay, its own tilt, its own moment to fall: a wall being laid left to right
  const stagger = Math.max(0.02, +opts.stagger || 0.055);
  const spread = Math.max(2, +opts.spread || 9);
  bricks.forEach((b, i) => {
    const hue = 14 + Math.random() * 8;                          // terracotta, clay to ember
    const sat = 52 + Math.random() * 14;
    const li = 40 + Math.random() * 9;
    const f = b.firstElementChild;
    f.style.setProperty('--bf-hi', `hsl(${hue + 4} ${sat}% ${li + 12}%)`);
    f.style.setProperty('--bf-mid', `hsl(${hue} ${sat}% ${li}%)`);
    f.style.setProperty('--bf-lo', `hsl(${hue - 3} ${sat + 6}% ${li - 12}%)`);
    f.style.setProperty('--tilt', ((Math.random() * 2 - 1) * 1.6).toFixed(2) + 'deg');
    b.style.setProperty('--r', ((Math.random() * 2 - 1) * spread).toFixed(1) + 'deg');
    b.style.setProperty('--d', (i * stagger + Math.random() * 0.04).toFixed(2) + 's');
    // the demolition: when this brick breaks loose, where it drifts, how hard it spins
    b.__demo = {
      s: 0.08 + Math.random() * 0.55,                            // share of the exit scroll where the brick lets go
      dx: (Math.random() * 2 - 1) * 90,                          // sideways drift px
      spin: (Math.random() < 0.5 ? -1 : 1) * (40 + Math.random() * 130),
      g: 0.75 + Math.random() * 0.5                              // how fast it drops
    };
  });
  const total = bricks.length * stagger + 1.15;
  root.style.setProperty('--subd', (total - 0.25).toFixed(2) + 's');
  const sub = root.querySelector(opts.sub || '.mo-bf__sub');

  root.classList.add('is-live');
  const on = () => {
    if (root.classList.contains('is-on')) return;
    root.classList.add('is-on');
    setTimeout(() => { root.classList.add('is-set'); arm(); }, total * 1000 + 120);
  };
  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting) { on(); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(root);
  } else on();

  // the demolition: driven by how far the section has scrolled out above the screen
  let armed = false, ticking = false, dead = false;
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const demolish = () => {
    ticking = false;
    if (!armed || dead) return;
    const r = root.getBoundingClientRect();
    const p = clamp01(-r.top / (innerHeight * 0.85));
    for (const b of bricks) {
      const d = b.__demo;
      const q = clamp01((p - d.s) / (1 - d.s));
      if (q <= 0) { b.style.transform = ''; b.style.opacity = ''; continue; }
      const drop = q * q * innerHeight * d.g;
      b.style.transform = `translate3d(${(d.dx * q).toFixed(1)}px, ${drop.toFixed(1)}px, 0) rotate(${(d.spin * q).toFixed(1)}deg)`;
      b.style.opacity = q > 0.82 ? String(Math.max(0, 1 - (q - 0.82) / 0.18)) : '';
    }
    if (sub) {
      sub.style.opacity = String(Math.max(0, 1 - p * 2.2));
      sub.style.transform = p > 0.02 ? `translateY(${(p * 60).toFixed(1)}px)` : '';
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(demolish); } };
  function arm() {
    if (armed || dead) return;
    armed = true;
    addEventListener('scroll', onScroll, { passive: true });
    demolish();
  }

  return {
    destroy() {
      dead = true;
      io?.disconnect();
      removeEventListener('scroll', onScroll);
      type.textContent = text;
      type.removeAttribute('aria-label');
      root.classList.remove('mo-bf', 'is-live', 'is-on', 'is-set');
    }
  };
}
