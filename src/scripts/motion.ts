import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);

// Прийоми й криві з Jitter: Slow down 50, Smooth 50, Natural 80 і Natural 70
export const SLOW = CustomEase.create('jitterSlow', '0.046,0.705,0.478,1');
export const SMOOTH = CustomEase.create('jitterSmooth', '0.5,0,0,1');
export const NATURAL = CustomEase.create(
  'jitterNatural',
  'M0,0 C0.3045,0.0045 0.491,0.0875 0.5,0.5 0.509,0.9125 0.6955,0.9955 1,1',
);
export const NATURAL_SOFT = CustomEase.create(
  'jitterNaturalSoft',
  'M0,0 C0.3026,0.0113 0.4638,0.0775 0.5,0.5 0.5362,0.9225 0.6974,0.9887 1,1',
);

/**
 * Mask slide in: зсув і обрізання рухаються разом, тож край маски стоїть на місці.
 * bleed (%) розширює маску за межі рядка, щоб не зрізати хвостики літер
 */
export const rise = (
  targets: HTMLElement[],
  {
    stagger = 0 as number | ((i: number) => number),
    duration = 0.8,
    ease = SLOW,
    down = false,
    bleed = 0,
  } = {},
) => {
  const edge = `${-bleed}%`;
  return gsap.fromTo(
    targets,
    {
      yPercent: (down ? -1 : 1) * (100 + bleed),
      clipPath: down ? `inset(100% ${edge} ${edge} ${edge})` : `inset(${edge} ${edge} 100% ${edge})`,
    },
    {
      yPercent: 0,
      clipPath: `inset(${edge} ${edge} ${edge} ${edge})`,
      duration,
      ease,
      stagger,
      clearProps: 'transform,clipPath',
    },
  );
};

/** Абзац, поділений на слова, виїжджає рядками: усі слова рядка стартують разом */
export const riseLines = (words: HTMLElement[]) => {
  const lines = [...new Set(words.map((word) => word.offsetTop))];
  return rise(words, { stagger: (i) => lines.indexOf(words[i].offsetTop) * 0.09, duration: 0.9 });
};

/** Slide in: зсув із прозорості, відстань у px */
export const slideIn = (targets: HTMLElement[], distance: number, duration: number, stagger = 0) =>
  gsap.fromTo(
    targets,
    { y: distance, opacity: 0 },
    { y: 0, opacity: 1, duration, ease: SLOW, stagger, clearProps: 'transform,opacity' },
  );

/** Blur & Slide in */
export const focus = (
  targets: HTMLElement[],
  { stagger = 0.15, duration = 0.8, blur = 0.26, shift = 50 } = {},
) =>
  gsap.fromTo(
    targets,
    { yPercent: shift, opacity: 0, filter: `blur(${blur}em)` },
    { yPercent: 0, opacity: 1, filter: 'blur(0em)', duration, ease: SLOW, stagger, clearProps: 'transform,opacity,filter' },
  );

/** Mask reveal: графік відкривається краєм маски */
export const reveal = (targets: HTMLElement[], from: string, ease: gsap.EaseFunction, duration = 1) =>
  gsap.fromTo(targets, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', duration, ease, clearProps: 'clipPath' });

/** Безперервний рух: викликає update на кожному кадрі, лише поки елемент видно на екрані */
export const whileVisible = (target: HTMLElement, update: (seconds: number) => void) => {
  const tick = (_time: number, delta: number) => update(Math.min(delta, 50) / 1000);
  const observer = new IntersectionObserver(([entry]) => {
    gsap.ticker.remove(tick);
    if (entry.isIntersecting) gsap.ticker.add(tick);
  });
  return {
    start: () => observer.observe(target),
    stop: () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
    },
  };
};
