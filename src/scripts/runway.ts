import { gsap } from 'gsap';
import { whileVisible } from './motion';

// Лінія Runway на полі 248×46: рівний підйом і хвиля, що повторюється без шва
const LEFT = 1;
const RIGHT = 236.4;
const LENGTH = RIGHT - LEFT;
const RISE = { from: 31.5, to: 9.2 };
const WAVE = [0, -0.89, -1.66, -4.78, -3.48, 2.51, 8.85, 10.59, 5.55, 3.95, 7.67, 6.32, 2.33, -0.64];
const FLOOR = 45.5;
const SEGMENTS = 80;

/** Плавна крива через точки хвилі (Catmull-Rom) */
const waveAt = (x: number) => {
  const position = (gsap.utils.wrap(0, LENGTH, x) / LENGTH) * WAVE.length;
  const i = Math.floor(position);
  const t = position - i;
  const [a, b, c, d] = [-1, 0, 1, 2].map((step) => WAVE[(i + step + WAVE.length) % WAVE.length]);
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
};

/** Лінія, заливка під нею й висота кінцевої точки, коли хвиля зсунута на shift */
export const runwayShape = (shift: number) => {
  const points = Array.from({ length: SEGMENTS + 1 }, (_, i) => {
    const x = (i / SEGMENTS) * LENGTH;
    const y = RISE.from + ((RISE.to - RISE.from) * x) / LENGTH + waveAt(x + shift);
    return [LEFT + x, y];
  });
  const line = `M${points.map((point) => point.map((v) => v.toFixed(2)).join(' ')).join('L')}`;
  return { line, area: `${line}V${FLOOR}H${LEFT}Z`, end: points[SEGMENTS][1] };
};

/** Швидкість у пікселях макета за секунду */
const SPEED = 20;

/** Лінія безперервно пливе вліво, точка на кінці стоїть праворуч і гойдається разом із нею */
export const createRunwayFlow = (card: HTMLElement) => {
  const [line, area] = ['[data-runway-line]', '[data-runway-area]'].map((name) => card.querySelector(name)!);
  const dots = card.querySelectorAll('[data-runway-dot]');
  let shift = 0;

  const draw = () => {
    const shape = runwayShape(shift);
    line.setAttribute('d', shape.line);
    area.setAttribute('d', shape.area);
    dots.forEach((dot) => dot.setAttribute('cy', shape.end.toFixed(2)));
  };

  const flow = whileVisible(card, (seconds) => {
    shift = (shift + SPEED * seconds) % LENGTH;
    draw();
  });

  return {
    start: flow.start,
    stop: () => {
      flow.stop();
      shift = 0;
      draw();
    },
  };
};
