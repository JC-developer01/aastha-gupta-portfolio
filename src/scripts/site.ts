import './motion';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(Flip, ScrollTrigger);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;

/* ---------- The balance ---------- */
const rig = $('[data-rig]');
const beam = $('[data-beam]');
const left = $('[data-hang=l]');
const right = $('[data-hang=r]');
const pan = $('[data-pan]');
const tray = $('[data-tray]');
const status = $('[data-status]');
const all = [...document.querySelectorAll<HTMLButtonElement>('.weight')];

const TILT_PER_WEIGHT = 1.25; // degrees for each weight still missing
const words = ['None', 'One', 'Two', 'Three', 'Four', 'Five'];
const state = { angle: 0, nudge: 0 };
let arm = 0;

function measure() {
  // Distance from the pivot to the point where each pan hangs.
  arm = (right.offsetLeft + right.offsetWidth / 2 - (left.offsetLeft + left.offsetWidth / 2)) / 2;
  render();
}
function render() {
  const a = state.angle + state.nudge;
  const drop = Math.sin((a * Math.PI) / 180) * arm;
  gsap.set(beam, { rotation: a });
  gsap.set(left, { y: -drop });
  gsap.set(right, { y: drop });
}
const target = () => -(all.length - pan.children.length) * TILT_PER_WEIGHT;
function settle() {
  gsap.to(state, {
    angle: target(),
    duration: calm ? 0 : 2,
    ease: 'elastic.out(1, 0.35)',
    onUpdate: render,
    overwrite: 'auto',
  });
}

// On phones the spare weights hop once, to show they can be tapped.
let hop = !calm && matchMedia('(max-width: 800px)').matches
  ? gsap.to([...tray.children], { y: -7, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 1, stagger: 0.13, delay: 2 })
  : null;

function toggle(btn: HTMLButtonElement) {
  if (hop) {
    hop.kill();
    gsap.set(all, { y: 0 });
    hop = null;
  }
  const flip = Flip.getState(all);
  const adding = btn.parentElement === tray;
  const home = adding ? pan : tray;
  // Keep the widest weight at the bottom, whichever order they are added in.
  const next = [...home.children].find((c) => Number((c as HTMLElement).dataset.i) > Number(btn.dataset.i));
  home.insertBefore(btn, next ?? null);
  btn.setAttribute('aria-pressed', String(adding));
  btn.focus({ preventScroll: true });
  if (!calm) Flip.from(flip, { duration: 0.55, ease: 'power2.inOut', scale: false });

  const n = pan.children.length;
  status.textContent =
    n === all.length
      ? 'Level. Five facts, one student, and the scale agrees.'
      : `${words[n]} of five weights ${n === 1 ? 'is' : 'are'} on. Add the rest to level the beam.`;
  settle();
}
all.forEach((b) => b.addEventListener('click', () => toggle(b)));

measure();
new ResizeObserver(measure).observe(rig);
document.fonts.ready.then(measure);
settle();

if (!calm) {
  // Scrolling disturbs the beam; it swings back when the page is still.
  ScrollTrigger.create({
    trigger: rig,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate(self) {
      gsap.killTweensOf(state, 'nudge');
      state.nudge = gsap.utils.clamp(-2.5, 2.5, self.getVelocity() / 700);
      render();
      gsap.to(state, { nudge: 0, duration: 1.6, ease: 'elastic.out(1, 0.3)', onUpdate: render });
    },
  });
}
