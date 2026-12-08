/*
 * Effets au défilement — reproduction fidèle du comportement Elementor Pro
 * du site WordPress d'origine (même logique, mêmes formules) :
 *   1. [data-sticky]  : « Sticky top » d'Elementor (jquery.sticky) — l'élément devient
 *                       position:fixed en haut de l'écran et le reste jusqu'en bas de page ;
 *                       un espace réservé garde sa place dans la page.
 *   2. [data-mfx]     : « Motion effects » au défilement (translation verticale, opacité,
 *                       fond en mouvement), formules d'Elementor Pro (motion-fx/actions.js).
 *   3. [data-anim]    : animations d'entrée (fadeIn, fadeInUp, fadeInDown) avec délai,
 *                       déclenchées quand l'élément entre dans l'écran.
 */

type Device = 'widescreen' | 'desktop' | 'tablet' | 'mobile';

// Points de rupture identiques au site WordPress : mobile ≤767, tablette ≤1024, grand écran ≥1600.
function device(): Device {
  if (matchMedia('(max-width: 767px)').matches) return 'mobile';
  if (matchMedia('(max-width: 1024px)').matches) return 'tablet';
  if (matchMedia('(min-width: 1600px)').matches) return 'widescreen';
  return 'desktop';
}
const onDevice = (list: string | undefined | null) =>
  !list || list.split(/[\s,]+/).includes(device());

/* ---------------------------------------------------------------- 1. Sticky */

function outer(el: HTMLElement, dim: 'width' | 'height') {
  const cs = getComputedStyle(el);
  let v = parseFloat(cs[dim]);
  if (cs.boxSizing !== 'border-box') {
    const sides = dim === 'height' ? ['top', 'bottom'] : ['left', 'right'];
    for (const p of ['border', 'padding']) for (const s of sides)
      v += parseFloat(cs.getPropertyValue(`${p}-${s}${p === 'border' ? '-width' : ''}`)) || 0;
  }
  return v;
}

class Sticky {
  el: HTMLElement;
  spacer: HTMLElement | null = null;
  stuck = false;
  width = 0;
  left = 0;
  backup = '';
  constructor(el: HTMLElement) { this.el = el; }

  private viewportTop(el: HTMLElement) { return el.getBoundingClientRect().top; }

  private sizes() {
    this.width = outer(this.el, 'width');
    this.left = this.el.getBoundingClientRect().left + scrollX;
  }
  private addSpacer() {
    // Elementor clone l'élément ; un bloc vide de mêmes dimensions et marges donne le même rendu.
    const cs = getComputedStyle(this.el);
    const s = document.createElement('div');
    s.className = 'sticky-spacer';
    s.setAttribute('aria-hidden', 'true');
    s.style.cssText = `visibility:hidden;height:${outer(this.el, 'height')}px;margin-top:${cs.marginTop};margin-bottom:${cs.marginBottom};flex-shrink:0;width:${this.width}px;max-width:100%`;
    this.el.after(s);
    this.spacer = s;
  }
  private stickEl() {
    this.backup = this.el.getAttribute('style') ?? '';
    this.el.style.position = 'fixed';
    this.el.style.width = this.width + 'px';
    this.el.style.marginTop = '0';
    this.el.style.marginBottom = '0';
    this.el.style.top = '0px';
    this.el.style.bottom = '';
    if (this.left) this.el.style.insetInlineStart = this.left + 'px';
    this.el.classList.add('is-sticky');
  }
  private unstickEl() {
    // Ne restaure que les propriétés touchées (les effets de mouvement écrivent aussi dans style).
    for (const p of ['position', 'width', 'margin-top', 'margin-bottom', 'top', 'bottom', 'inset-inline-start'])
      this.el.style.removeProperty(p);
    const tmp = document.createElement('div');
    tmp.setAttribute('style', this.backup);
    for (const p of ['position', 'width', 'margin-top', 'margin-bottom', 'top', 'bottom', 'inset-inline-start']) {
      const v = tmp.style.getPropertyValue(p);
      if (v) this.el.style.setProperty(p, v);
    }
    this.el.classList.remove('is-sticky');
  }
  stick() { this.sizes(); this.addSpacer(); this.stickEl(); this.stuck = true; }
  unstick() { this.unstickEl(); this.spacer?.remove(); this.spacer = null; this.stuck = false; }

  check() {
    if (this.stuck) {
      if (this.spacer && this.viewportTop(this.spacer) > 0) this.unstick();
    } else if (this.viewportTop(this.el) <= 0) {
      this.stick();
    }
  }
  resize() {
    if (!this.stuck) return;
    this.unstickEl(); this.spacer?.remove();
    this.sizes(); this.addSpacer(); this.stickEl();
  }
}

/* ---------------------------------------------------------- 2. Motion effects */

type Range = { start: number; end: number };
type MfxAction = { speed?: number; direction?: string; level?: number; range?: Range; affectedRange?: Range };
type MfxConf = {
  type: 'element' | 'background';
  range?: 'viewport' | 'page';
  devices?: string[];
  translateY?: MfxAction;
  opacity?: MfxAction;
};

const toFixed2 = (n: number) => +n.toFixed(2);

function viewportPercentage(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const y1 = r.top - innerHeight;
  const y2 = r.top + el.clientHeight; // jQuery .height()
  const start = 0 - y1;
  const end = y2 - y1;
  return parseFloat((Math.max(0, Math.min(start / end, 1)) * 100).toFixed(2));
}
function pageScrollPercentage() {
  const h = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  return ((document.documentElement.scrollTop + document.body.scrollTop) / h) * 100;
}
function movePointFrom(movable: number, passed: number) { return toFixed2((passed / movable) * 100); }
function directionMovePoint(passed: number, direction: string | undefined, range: Range) {
  let mp: number;
  if (passed < range.start) {
    if (direction === 'out-in') mp = 0;
    else if (direction === 'in-out') mp = 100;
    else { mp = movePointFrom(range.start, passed); if (direction === 'in-out-in') mp = 100 - mp; }
  } else if (passed < range.end) {
    if (direction === 'in-out-in') mp = 0;
    else if (direction === 'out-in-out') mp = 100;
    else { mp = movePointFrom(range.end - range.start, passed - range.start); if (direction === 'in-out') mp = 100 - mp; }
  } else if (direction === 'in-out') mp = 0;
  else if (direction === 'out-in') mp = 100;
  else { mp = movePointFrom(100 - range.end, 100 - passed); if (direction === 'in-out-in') mp = 100 - mp; }
  return mp;
}

class Motion {
  el: HTMLElement;
  conf: MfxConf;
  target: HTMLElement;
  layer: HTMLElement | null = null;
  container: HTMLElement | null = null;
  active = false;
  lastY = NaN;
  movableY = 0;
  constructor(el: HTMLElement, conf: MfxConf) {
    this.el = el; this.conf = conf; this.target = el;
  }
  activate() {
    if (this.active) return;
    this.active = true;
    this.el.classList.add('mfx-element');
    if (this.conf.type === 'background') {
      this.el.classList.add('mfx-bg');
      this.container = document.createElement('div');
      this.container.className = 'mfx-container';
      this.layer = document.createElement('div');
      this.layer.className = 'mfx-layer';
      const sy = this.conf.translateY ? (this.conf.translateY.speed ?? 0) * 10 : 0;
      this.layer.style.width = '100%';
      this.layer.style.height = 100 + sy + '%';
      this.container.prepend(this.layer);
      this.el.prepend(this.container);
      this.target = this.layer;
    }
    this.dimensions();
    this.lastY = NaN;
    this.run();
  }
  deactivate() {
    if (!this.active) return;
    this.active = false;
    this.el.classList.remove('mfx-element', 'mfx-bg');
    this.container?.remove(); this.container = null; this.layer = null;
    this.target = this.el;
    for (const p of ['transform', 'opacity', 'will-change', '--translateY']) this.el.style.removeProperty(p);
  }
  dimensions() {
    if (this.layer) this.movableY = this.layer.offsetHeight - this.el.offsetHeight;
  }
  run(force = false) {
    if (!this.active) return;
    if (!force && scrollY === this.lastY) return;
    this.lastY = scrollY;
    const parent = this.el.parentElement as HTMLElement;
    const passed = this.conf.range === 'page' ? pageScrollPercentage() : viewportPercentage(parent);
    for (const name of ['translateY', 'opacity'] as const) {
      const a = this.conf[name];
      if (!a) continue;
      let p = passed;
      if (a.affectedRange) {
        if (a.affectedRange.start > p) p = a.affectedRange.start;
        if (a.affectedRange.end < p) p = a.affectedRange.end;
      }
      if (name === 'translateY') {
        if (a.direction) p = 100 - p;
        const step = this.conf.type === 'element'
          ? -(p - 50) * (a.speed ?? 0)
          : -((this.movableY * p) / 100);
        this.target.style.setProperty('--translateY', step + 'px');
        this.target.style.transform = 'translateY(var(--translateY))';
      } else {
        const mp = directionMovePoint(p, a.direction, a.range ?? { start: 20, end: 80 });
        const level = (a.level ?? 10) / 10;
        this.target.style.opacity = String(1 - level + (level * mp) / 100);
        this.target.style.willChange = 'opacity';
      }
    }
  }
}

/* ---------------------------------------------------------- 3. Animations d'entrée */

function initEntrance() {
  const els = [...document.querySelectorAll<HTMLElement>('[data-anim]')];
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target as HTMLElement;
      io.unobserve(el);
      const delay = parseInt(el.dataset.animDelay || '0', 10);
      setTimeout(() => {
        el.classList.remove('e-invisible');
        el.classList.add('animated', el.dataset.anim!);
      }, delay);
    }
  }, { rootMargin: '0px', threshold: [0] });
  els.forEach((el) => io.observe(el));
}

/* ---------------------------------------------------------- Démarrage */

function init() {
  initEntrance();

  // Ordre identique à Elementor : les éléments sont initialisés dans l'ordre du document.
  const stickies = [...document.querySelectorAll<HTMLElement>('[data-sticky]')].map((el) => ({ el, s: new Sticky(el), on: false }));
  const motions = [...document.querySelectorAll<HTMLElement>('[data-mfx]')].map((el) => {
    const conf = JSON.parse(el.dataset.mfx!) as MfxConf;
    return { m: new Motion(el, conf), devices: conf.devices };
  });

  const applyDevices = () => {
    for (const x of stickies) {
      const want = onDevice(x.el.dataset.sticky);
      if (want && !x.on) { x.on = true; x.s.check(); }
      else if (!want && x.on) { x.on = false; if (x.s.stuck) x.s.unstick(); }
    }
    for (const x of motions) {
      const want = !x.devices || x.devices.includes(device());
      if (want) x.m.activate(); else x.m.deactivate();
    }
  };

  const onScroll = () => {
    for (const x of stickies) if (x.on) x.s.check();
  };
  // Comme Elementor : chaque effet tourne image par image tant que son parent est à l'écran.
  const inView = new Map<Motion, boolean>();
  const mio = new IntersectionObserver((entries) => {
    for (const e of entries) for (const x of motions) {
      const watched = x.m.conf.range === 'page' ? document.body : x.m.el.parentElement;
      if (watched === e.target) inView.set(x.m, e.isIntersecting);
    }
  });
  for (const x of motions) mio.observe(x.m.conf.range === 'page' ? document.body : x.m.el.parentElement!);
  const loop = () => {
    for (const x of motions) if (inView.get(x.m)) x.m.run();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  const onResize = () => {
    applyDevices();
    for (const x of stickies) if (x.on) x.s.resize();
    for (const x of motions) { x.m.dimensions(); x.m.run(true); }
  };

  applyDevices();
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onResize);
  addEventListener('load', onResize);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
