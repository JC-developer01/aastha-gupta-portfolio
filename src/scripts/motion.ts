import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const mm = gsap.matchMedia();
const MOTION = '(prefers-reduced-motion: no-preference)';
const calm = () => !matchMedia(MOTION).matches;
const q = <T extends Element = HTMLElement>(s: string, from: ParentNode = document) => [...from.querySelectorAll<T>(s)];

/* ---------- Report charts: bars race, figures count ---------- */
type Measure = { label: string; a: number; b: number; at: string; bt: string };
const countText = (v: number, final: string) => {
  const decimals = final.match(/\.(\d+)/)?.[1].length ?? 0;
  const n = v.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (final.startsWith('₹') ? '₹' : '') + n + (final.endsWith('%') ? '%' : '');
};
q('[data-chart]').forEach((chart) => {
  const data: Measure[] = JSON.parse(chart.dataset.chart!);
  const tabs = q<HTMLButtonElement>('button', chart);
  const fills = q('.fill', chart);
  const values = q('.line b', chart);
  const names = q('.line > span', chart).map((n) => n.textContent);
  const say = chart.querySelector('[data-say]')!;

  const show = (m: Measure) => {
    const max = Math.max(m.a, m.b);
    ([[m.a, m.at], [m.b, m.bt]] as const).forEach(([v, text], i) => {
      gsap.killTweensOf(fills[i]);
      if (calm()) {
        fills[i].style.width = `${(v / max) * 100}%`;
        values[i].textContent = text;
        return;
      }
      gsap.fromTo(fills[i], { width: '0%' }, {
        width: `${(v / max) * 100}%`,
        duration: 1.1,
        delay: i * 0.12,
        ease: 'expo.out',
        onUpdate() { values[i].textContent = countText(v * this.ratio, text); },
        onComplete() { values[i].textContent = text; },
      });
    });
  };
  tabs.forEach((tab, i) =>
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
      const m = data[i];
      show(m);
      say.textContent = `${m.label}: ${names[0]} ${m.at}, ${names[1]} ${m.bt}`;
    }),
  );
  if (!calm()) {
    const current = () => data[tabs.findIndex((t) => t.getAttribute('aria-pressed') === 'true')];
    // Waits until the chart is really on screen, so on phones the second card races when it is swiped in.
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      show(current());
    }, { threshold: 0.6 });
    seen.observe(chart);
  }
});

/* ---------- Phones: tap a hallmark to strike it again ---------- */
const plate = document.querySelector<HTMLElement>('[data-plate]')!;
const strikes = q<HTMLButtonElement>('[data-strike]');
strikes.forEach((btn) =>
  btn.addEventListener('click', () => {
    const item = btn.parentElement!;
    const punch = item.querySelector('[data-punch]');
    strikes.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    plate.textContent = item.querySelector('p')!.textContent;
    if (calm()) return;
    gsap.killTweensOf(punch);
    gsap.set(punch, { opacity: 1 });
    gsap.timeline()
      .fromTo(punch, { scale: 1.7, rotation: -10 }, { scale: 0.88, rotation: 0, duration: 0.18, ease: 'power3.in' })
      .to(punch, { scale: 1, duration: 0.5, ease: 'elastic.out(1.2, 0.35)' })
      .fromTo('[data-ingot]', { y: 5 }, { y: 0, duration: 0.45, ease: 'elastic.out(1.4, 0.3)' }, 0.18)
      .fromTo(plate, { opacity: 0.2 }, { opacity: 1, duration: 0.3 }, 0.18);
  }),
);

/* ---------- Phones: the reports are a deck you swipe ---------- */
const deck = document.querySelector<HTMLElement>('[data-deck]')!;
const cards = q('[data-issue]', deck);
const pages = q<HTMLButtonElement>('[data-pager] button');
const cardLeft = (i: number) => cards[i].offsetLeft - cards[0].offsetLeft;
deck.addEventListener('scroll', () => {
  // On tablets the deck runs out before card two reaches the left edge, so use whichever is shorter.
  const end = Math.min(cardLeft(1), deck.scrollWidth - deck.clientWidth);
  const at = deck.scrollLeft > end / 2 ? 1 : 0;
  pages.forEach((p, i) => p.setAttribute('aria-pressed', String(i === at)));
}, { passive: true });
pages.forEach((p, i) => p.addEventListener('click', () => deck.scrollTo({ left: cardLeft(i), behavior: calm() ? 'auto' : 'smooth' })));
mm.add(`${MOTION} and (max-width: 800px)`, () => {
  // One slide in from the side, to show that the deck moves sideways.
  gsap.from(cards, { x: 90, duration: 0.9, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: deck, start: 'top 80%' } });
});

/* ---------- Journey: a coin rolls from Rand to Rupee ----------
   Created before the triggers below it, because pinning changes their positions. */
const route = document.querySelector<HTMLElement>('[data-route]')!;
const rail = route.querySelector<HTMLElement>('[data-rail]')!;
const coin = route.querySelector<HTMLElement>('[data-coin]')!;
const face = coin.querySelector('span')!;
const railFill = route.querySelector('[data-rail-fill]')!;
const setFace = (progress: number) => { face.textContent = progress < 0.36 ? 'R' : '₹'; };
// Whole turns only, so the coin always stops with its face upright.
const spin = (distance: number, size: number) => Math.round(distance / (Math.PI * size)) * 360;

/* The molten title and report cards sit above the pin, so they come first. */
mm.add(MOTION, () => {
  gsap.fromTo('[data-molten]', { '--fill': '-4%' }, {
    '--fill': '106%', ease: 'none',
    scrollTrigger: { trigger: '[data-molten]', start: 'top 85%', end: 'top 25%', scrub: 0.5 },
  });
  // Hallmarks: each punch comes down hard and the text jolts.
  q('[data-punch]').forEach((el, i) => {
    const text = el.nextElementSibling;
    gsap.timeline({ scrollTrigger: { trigger: el.parentElement, start: 'top 82%' }, delay: (i % 3) * 0.16 })
      .from(el, { scale: 2.4, opacity: 0, rotation: i % 2 ? 24 : -24, duration: 0.38, ease: 'power4.in' })
      .fromTo(el, { scale: 0.9 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1.2, 0.35)' })
      .from(text, { x: 14, duration: 0.5, ease: 'elastic.out(1, 0.4)' }, '<');
  });
});

mm.add(`${MOTION} and (min-width: 801px)`, () => {
  q('[data-issue]').forEach((card, i) =>
    gsap.from(card, {
      y: i ? 140 : 70, rotation: i ? 4 : -4, transformOrigin: i ? '0% 100%' : '100% 100%', ease: 'none',
      scrollTrigger: { trigger: '.issues', start: 'top 95%', end: 'top 35%', scrub: 0.6 },
    }),
  );
});

mm.add(`${MOTION} and (min-width: 801px) and (min-height: 560px)`, () => {
  route.classList.add('sideways');
  const track = route.querySelector<HTMLElement>('[data-track]')!;
  const travel = () => Math.max(0, track.scrollWidth - innerWidth);
  const roll = () => rail.clientWidth - coin.offsetWidth;
  gsap.timeline({
    defaults: { ease: 'none', duration: 1 },
    scrollTrigger: {
      trigger: route.querySelector('[data-pin]'), start: 'top top', end: () => `+=${travel()}`,
      pin: true, scrub: 0.6, invalidateOnRefresh: true, onUpdate: (self) => setFace(self.progress),
    },
  })
    .to(track, { x: () => -travel() }, 0)
    .fromTo(coin, { x: 0, rotation: 0 }, { x: roll, rotation: () => spin(roll(), coin.offsetWidth) }, 0)
    .fromTo(railFill, { scaleX: 0 }, { scaleX: 1 }, 0);
  return () => route.classList.remove('sideways');
});

/* On phones the cities are swiped, and the coin follows. It can also be dragged. */
const PHONE = '(max-width: 800px)';
const view = route.querySelector<HTMLElement>('[data-view]')!;
const stops = q<HTMLButtonElement>('[data-stop]', route);
const names = q('.ledger h3', route);
const viewRoom = () => view.scrollWidth - view.clientWidth;
// An even number of turns, so the face is upright at the middle city as well as the last.
const turns = (distance: number) => Math.max(1, Math.round(distance / (Math.PI * coin.offsetWidth) / 2)) * 720;
mm.add(PHONE, () => {
  const sync = () => {
    const p = viewRoom() > 0 ? gsap.utils.clamp(0, 1, view.scrollLeft / viewRoom()) : 0;
    const roll = rail.clientWidth - coin.offsetWidth;
    gsap.set(coin, { x: p * roll, rotation: calm() ? 0 : p * turns(roll) });
    gsap.set(railFill, { scaleX: p });
    setFace(p);
    stops.forEach((s, i) => s.setAttribute('aria-pressed', String(i === Math.round(p * (stops.length - 1)))));
    // Names lag behind the swipe, so they feel heavier than the text under them.
    if (!calm()) names.forEach((n, i) => gsap.set(n, { x: (i - p * (names.length - 1)) * 90 }));
  };
  const goTo = (i: number) => view.scrollTo({ left: (viewRoom() * i) / (stops.length - 1), behavior: calm() ? 'auto' : 'smooth' });
  const taps = stops.map((s, i) => { const f = () => goTo(i); s.addEventListener('click', f); return () => s.removeEventListener('click', f); });

  let dragging = false;
  const drag = (e: PointerEvent) => {
    if (!dragging) return;
    const box = rail.getBoundingClientRect();
    const half = coin.offsetWidth / 2;
    view.scrollLeft = gsap.utils.clamp(0, 1, (e.clientX - box.left - half) / (box.width - half * 2)) * viewRoom();
  };
  const grab = (e: PointerEvent) => {
    dragging = true;
    coin.setPointerCapture(e.pointerId);
    view.style.scrollSnapType = 'none';
  };
  const release = () => {
    if (!dragging) return;
    dragging = false;
    goTo(Math.round((view.scrollLeft / viewRoom()) * (stops.length - 1)));
    // Snapping comes back once the coin has settled on a city.
    gsap.delayedCall(0.6, () => { if (!dragging) view.style.scrollSnapType = ''; });
  };
  coin.addEventListener('pointerdown', grab);
  coin.addEventListener('pointermove', drag);
  coin.addEventListener('pointerup', release);
  coin.addEventListener('pointercancel', release);
  view.addEventListener('scroll', sync, { passive: true });
  const watch = new ResizeObserver(sync);
  watch.observe(view);
  if (!calm()) {
    gsap.from(route.querySelectorAll('.ledger > li:first-child li'), {
      x: 120, duration: 0.8, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: view, start: 'top 75%' },
    });
    gsap.from(rail, { x: -innerWidth, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: rail, start: 'top 95%' } });
  }
  return () => {
    taps.forEach((off) => off());
    coin.removeEventListener('pointerdown', grab);
    coin.removeEventListener('pointermove', drag);
    coin.removeEventListener('pointerup', release);
    coin.removeEventListener('pointercancel', release);
    view.removeEventListener('scroll', sync);
    watch.disconnect();
    view.style.scrollSnapType = '';
    gsap.set([coin, railFill, ...names], { clearProps: 'transform' });
  };
});

mm.add(MOTION, () => {
  /* ---------- Leadership ---------- */
  q('[data-frame]').forEach((f) => {
    gsap.timeline({ scrollTrigger: { trigger: f, start: 'top 95%', end: 'top 35%', scrub: 0.5 }, defaults: { ease: 'none' } })
      .fromTo(f, { clipPath: 'inset(14% 14% 14% 14%)' }, { clipPath: 'inset(0% 0% 0% 0%)' }, 0)
      .from(f.querySelector('img'), { scale: 1.3 }, 0);
  });
  gsap.fromTo('[data-wide]', { clipPath: 'inset(0% 32% 0% 32%)' }, {
    clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
    scrollTrigger: { trigger: '[data-wide]', start: 'top 90%', end: 'top 25%', scrub: 0.5 },
  });
  // There are two dot grids, one per layout. Only the one on screen is animated.
  q<SVGElement>('[data-odds]').filter((grid) => grid.getClientRects().length).forEach((grid) => {
    const chosen = grid.querySelectorAll('.on');
    gsap.timeline({ scrollTrigger: { trigger: grid, start: 'top 85%' } })
      .from(grid.querySelectorAll('circle'), { scale: 0, transformOrigin: '50% 50%', duration: 0.35, stagger: { amount: 0.9, grid: [10, 14], from: 'start' }, ease: 'back.out(2)' })
      .from(chosen, { fill: '#c3d0c9', duration: 0.25, stagger: 0.08 })
      .to(chosen, { scale: 1.45, transformOrigin: '50% 50%', duration: 0.5, stagger: 0.08, ease: 'elastic.out(1, 0.4)' }, '<');
  });

  /* ---------- Research: strata slide into line while the title is read ---------- */
  q('.strata i').forEach((band, i) =>
    gsap.fromTo(band, { xPercent: i % 2 ? 60 : -60 }, {
      xPercent: 0, ease: 'none',
      scrollTrigger: { trigger: '[data-research]', start: 'top bottom', end: 'top 15%', scrub: 0.4 + i * 0.15 },
    }),
  );
  gsap.from('[data-word]', {
    opacity: 0.18, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: '[data-research] h2', start: 'top 80%', end: 'bottom 55%', scrub: 0.3 },
  });

  /* ---------- Sport: a short scene each, replayed on hover or tap ---------- */
  const scenes: Record<string, (el: Element) => gsap.core.Timeline> = {
    Basketball: (el) => {
      const ball = el.querySelector('.ball');
      return gsap.timeline()
        .fromTo(ball, { x: -160 }, { x: 0, duration: 0.8, ease: 'none' }, 0)
        .fromTo(ball, { y: -10 }, { y: -92, duration: 0.45, ease: 'power2.out' }, 0)
        .to(ball, { y: -56, duration: 0.35, ease: 'power2.in' }, 0.45)
        .to(ball, { y: 0, duration: 0.75, ease: 'bounce.out' }, 0.8);
    },
    Swimming: (el) => {
      const [a, win, b] = el.querySelectorAll('.lane');
      return gsap.timeline()
        .fromTo(win, { x: -190 }, { x: 0, duration: 1.3, ease: 'power1.inOut' }, 0)
        .fromTo(a, { x: -142 }, { x: 0, duration: 1.3, ease: 'power1.inOut' }, 0)
        .fromTo(b, { x: -124 }, { x: 0, duration: 1.3, ease: 'power1.inOut' }, 0)
        .fromTo(win, { scale: 1.5, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' }, 1.3);
    },
    Karate: (el) =>
      gsap.timeline()
        .fromTo(el.querySelector('.belt'), { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.6, ease: 'expo.out' })
        .fromTo(el.querySelectorAll('.stripe'), { y: -90 }, { y: 0, duration: 0.3, stagger: 0.18, ease: 'power4.in' }),
    Football: (el) =>
      gsap.timeline()
        .fromTo(el.querySelector('.kick'), { x: -180, y: 0 }, { x: 14, duration: 0.6, ease: 'power2.in' }, 0)
        .fromTo(el.querySelector('.net'), { x: 0 }, { x: 9, duration: 0.1, yoyo: true, repeat: 1 }, 0.55)
        .to(el.querySelector('.kick'), { x: 0, duration: 0.5, ease: 'power2.out' }, 0.62),
  };
  const off: (() => void)[] = [];
  q('[data-game]').forEach((card, i) => {
    const tl = scenes[card.dataset.game!]?.(card);
    if (!tl) return;
    tl.pause(0);
    ScrollTrigger.create({ trigger: card, start: 'top 78%', once: true, onEnter: () => gsap.delayedCall((i % 4) * 0.2, () => tl.restart()) });
    const replay = () => { if (!tl.isActive()) tl.restart(); };
    card.addEventListener('pointerenter', replay);
    off.push(() => card.removeEventListener('pointerenter', replay));
  });

  /* ---------- Ticker tape ---------- */
  q('[data-tape]').forEach((row, i) =>
    gsap.fromTo(row, { xPercent: i ? -33 : 0 }, {
      xPercent: i ? 0 : -33, ease: 'none',
      scrollTrigger: { trigger: '.tape', start: 'top bottom', end: 'bottom top', scrub: 0.8 },
    }),
  );

  /* ---------- Contact: letters land like weights ---------- */
  gsap.from('[data-drop] i', {
    y: () => -document.querySelector<HTMLElement>('.contact')!.offsetHeight, rotation: () => gsap.utils.random(-35, 35), duration: 1.1, ease: 'bounce.out', stagger: 0.035,
    scrollTrigger: { trigger: '[data-drop]', start: 'top 75%' },
  });

  return () => off.forEach((f) => f());
});

/* ---------- Phones: photo gallery ---------- */
const reel = document.querySelector<HTMLElement>('[data-reel]')!;
const slides = q('[data-slide]', reel);
const parts = q('[data-part]');
const reelFill = document.querySelector<HTMLElement>('[data-reel-fill]')!;
const reelCount = document.querySelector<HTMLElement>('[data-reel-count]')!;
const syncReel = () => {
  const room = reel.scrollWidth - reel.clientWidth;
  if (room <= 0) return;
  const middle = reel.scrollLeft + reel.clientWidth / 2;
  let near = 0;
  let best = Infinity;
  slides.forEach((slide, i) => {
    const from = slide.offsetLeft - reel.offsetLeft;
    const gap = Math.max(from - middle, middle - (from + slide.offsetWidth), 0);
    if (gap < best) { best = gap; near = i; }
    // The picture drifts inside its frame as the frame moves past.
    const drift = gsap.utils.clamp(-1, 1, (from + slide.offsetWidth / 2 - middle) / reel.clientWidth);
    const img = slide.querySelector('img')!;
    gsap.set(img, { xPercent: calm() ? 0 : drift * -6, scale: Number(img.dataset.zoom) });
  });
  reelFill.style.transform = `scaleX(${(1 + (reel.scrollLeft / room) * (slides.length - 1)) / slides.length})`;
  reelCount.textContent = `${near + 1} / ${slides.length}`;
  parts.forEach((part, i) => part.classList.toggle('on', i === Number(slides[near].dataset.role)));
};
reel.addEventListener('scroll', syncReel, { passive: true });
new ResizeObserver(syncReel).observe(reel);
mm.add(`${MOTION} and (max-width: 800px)`, () => {
  gsap.from(slides, { x: 110, rotation: 3, duration: 0.9, stagger: 0.09, ease: 'power3.out', scrollTrigger: { trigger: reel, start: 'top 82%' } });
});
mm.add(`${MOTION} and (max-width: 600px)`, () => {
  // Research: the layers are laid down one by one, from alternate sides.
  q('[data-slab]').forEach((slab, i) =>
    gsap.fromTo(slab, { xPercent: i % 2 ? 100 : -100 }, {
      xPercent: 0, ease: 'power2.out',
      scrollTrigger: { trigger: slab.closest('.slabs'), start: () => `top+=${slab.offsetTop} 98%`, end: () => `top+=${slab.offsetTop} 66%`, scrub: 0.5, invalidateOnRefresh: true },
    }),
  );
  // The four sports tiles are dealt out from the middle of the board.
  q('[data-game]').forEach((tile, i) =>
    gsap.from(tile, {
      x: i % 2 ? -70 : 70, y: i < 2 ? 70 : -70, rotation: i % 2 ? -8 : 8, scale: 0.8,
      duration: 0.7, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.games', start: 'top 80%' },
    }),
  );
});

/* ---------- Phones: certificates flip, skills drop into the tray ---------- */
q<HTMLButtonElement>('[data-flip]').forEach((btn) =>
  btn.addEventListener('click', () => btn.setAttribute('aria-pressed', String(btn.getAttribute('aria-pressed') !== 'true'))),
);
const drawers = q<HTMLButtonElement>('[data-drawer]');
const toolSets = q('[data-tools]');
const dropTools = (set: Element) => {
  if (calm()) return;
  gsap.fromTo(set.children, { y: -260, rotation: () => gsap.utils.random(-30, 30) }, {
    y: 0, rotation: 0, duration: 0.85, stagger: { each: 0.06, from: 'end' }, ease: 'bounce.out', overwrite: true,
  });
};
drawers.forEach((btn, i) =>
  btn.addEventListener('click', () => {
    drawers.forEach((d) => d.setAttribute('aria-pressed', String(d === btn)));
    toolSets.forEach((set, n) => set.classList.toggle('on', n === i));
    dropTools(toolSets[i]);
  }),
);
mm.add(`${MOTION} and (max-width: 800px)`, () => {
  gsap.from('[data-cert]', {
    rotationY: (i) => (i ? 80 : -80), transformPerspective: 900, duration: 0.9, stagger: 0.12, ease: 'back.out(1.4)',
    scrollTrigger: { trigger: '.certs', start: 'top 85%' },
  });
  ScrollTrigger.create({ trigger: '.chest-tray', start: 'top 85%', once: true, onEnter: () => dropTools(document.querySelector('[data-tools].on')!) });
});

/* ---------- Phones: calling card ---------- */
mm.add(`${MOTION} and (max-width: 800px)`, () => {
  // The card lands after the headline and rocks level, like a loaded pan.
  gsap.from('[data-calling]', {
    y: 120, rotation: -9, duration: 1.3, ease: 'elastic.out(1, 0.55)',
    scrollTrigger: { trigger: '[data-calling]', start: 'top 92%' },
  });
});
const copyBtn = document.querySelector<HTMLButtonElement>('[data-copy]')!;
let copyReset = 0;
copyBtn.addEventListener('click', async () => {
  const label = copyBtn.querySelector('span')!;
  try {
    await navigator.clipboard.writeText(copyBtn.dataset.copy!);
    label.textContent = 'Copied';
  } catch {
    // Clipboard blocked: select the address so it can be copied by hand.
    getSelection()?.selectAllChildren(document.querySelector('.calling-mail')!);
    label.textContent = 'Address selected';
  }
  clearTimeout(copyReset);
  copyReset = window.setTimeout(() => { label.textContent = 'Copy address'; }, 2200);
});

/* ---------- Competitions ---------- */
mm.add(`${MOTION} and (min-width: 801px)`, () => {
  q('[data-bout] h3').forEach((h) =>
    gsap.from(h, {
      // Never start further left than the page margin, or the name is cut off.
      x: () => -Math.min(90, document.querySelector<HTMLElement>('.bouts')!.offsetLeft),
      ease: 'none',
      scrollTrigger: { trigger: h, start: 'top 98%', end: 'top 62%', scrub: 0.5, invalidateOnRefresh: true },
    }),
  );
});
mm.add(`${MOTION} and (max-width: 800px)`, () => {
  // The plates arrive apart and are pressed together.
  gsap.from('[data-bout]', {
    y: (i) => 50 + i * 60, duration: 0.8, ease: 'back.out(1.6)',
    scrollTrigger: { trigger: '.bouts', start: 'top 82%' },
  });
});
const squeezes = q<HTMLButtonElement>('[data-squeeze]');
squeezes.forEach((btn) =>
  btn.addEventListener('click', () =>
    squeezes.forEach((b) => {
      b.setAttribute('aria-expanded', String(b === btn));
      b.parentElement!.classList.toggle('open', b === btn);
    }),
  ),
);

/* Pinning adds height, so settle positions again once fonts are in and honour any #link. */
document.fonts.ready.then(() => {
  ScrollTrigger.refresh();
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
});
