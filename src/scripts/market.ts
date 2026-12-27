import { gsap } from 'gsap';
import { whileVisible } from './motion';

// Графік S&P 500 на полі 555×119: опорні точки [x, верх, низ]
const TREND = [
  [0, 78.3, 94.8],
  [123.6, 70, 107],
  [247.1, 47.8, 100.4],
  [370.7, 36.2, 108.7],
  [494.2, 24.7, 65.9],
  [555.3, 0, 41.2],
];
const WIDTH = 555.3;
export const STICKS = 113;
export const STICK_STEP = 553.7 / (STICKS - 1);
export const STICK_START = 0.8;
/** Крок між парами точок і місце зеленої позначки */
export const DOT_GAP = 123.6;
export const MARK_X = 370.7;
/** Точки позначки стоять трохи далі за край смужок, лінія виходить ще нижче */
export const MARK = { top: 10.6, bottom: 2.6, line: 9.8 };

/** Верх і низ графіка в точці x */
export const trendAt = (x: number) => {
  const at = gsap.utils.clamp(0, WIDTH, x);
  const next = Math.max(1, TREND.findIndex((point) => point[0] >= at));
  const [x1, top1, bottom1] = TREND[next - 1];
  const [x2, top2, bottom2] = TREND[next];
  const k = (at - x1) / (x2 - x1);
  return [top1 + (top2 - top1) * k, bottom1 + (bottom2 - bottom1) * k];
};

/** Швидкість у пікселях макета за секунду */
const SPEED = 10;
/** За скільки секунд нерухомий графік розганяється */
const EASE_IN = 2.5;
/** Як часто змінюється ціна і на скільки щонайбільше */
const PRICE_SECONDS = 1.2;
const PRICE_RANGE = 4.5;

/** Графік безперервно пливе вліво. Зупиняється, коли його не видно */
export const createMarketFlow = (card: HTMLElement) => {
  const all = <T extends Element>(selector: string) => [...card.querySelectorAll<T>(selector)];
  const sticks = all<SVGLineElement>('.stick');
  const dots = all<SVGCircleElement>('[data-flow-dot]');
  const [markTop, markBottom] = all<SVGCircleElement>('[data-mark-dot]');
  const [line] = all<SVGLineElement>('.active');
  const [badge] = all<HTMLElement>('.market__badge');
  const [price] = all<HTMLElement>('.market__value');
  const texts = [price, badge].map((el) => el.textContent!);
  const [basePrice, basePercent] = texts.map((text) => parseFloat(text.replace(/[^\d.]/g, '')));
  const format = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const [restTop, restBottom] = trendAt(MARK_X);

  let shift = 0;
  let power = 0;
  let wait = 0;
  let target = basePrice;
  let current = basePrice;

  const shape = (x: number) => {
    const [top, bottom] = trendAt(x);
    const w = x + shift;
    const middle = (top + bottom) / 2 + power * (6 * Math.sin(w / 62) + 3 * Math.sin(w / 27));
    const half = ((bottom - top) / 2) * (1 + power * (0.2 * Math.sin(w / 45 + 2) + 0.1 * Math.sin(w / 19)));
    return [middle - half, middle + half];
  };
  const set = (el: Element, values: Record<string, number>) => {
    for (const name in values) el.setAttribute(name, values[name].toFixed(2));
  };
  // Біля країв смужки й точки тануть, а не зникають ривком
  const edge = (x: number) => 1 - power * (1 - gsap.utils.clamp(0, 1, Math.min((x + 4) / 24, (WIDTH - x) / 12)));

  const draw = () => {
    sticks.forEach((stick, i) => {
      const x = STICK_START + i * STICK_STEP - (shift % STICK_STEP);
      const [y1, y2] = shape(x);
      set(stick, { x1: x, x2: x, y1, y2, opacity: edge(x) });
    });
    dots.forEach((dot, i) => {
      const x = (Math.floor(i / 2) + 1) * DOT_GAP - (shift % DOT_GAP);
      // Під зеленою позначкою вже є свої точки
      const near = Math.min(1, Math.abs(x - MARK_X) / 12);
      set(dot, { cx: x, cy: shape(x)[i % 2], opacity: x < WIDTH ? edge(x) * near : 0 });
    });
    const [top, bottom] = shape(MARK_X);
    set(markTop, { cy: top - MARK.top });
    set(markBottom, { cy: bottom + MARK.bottom });
    set(line, { y1: top - MARK.top, y2: bottom + MARK.line });
    const offset = (top + bottom - restTop - restBottom) / 2;
    badge.style.transform = `translateY(calc(${offset.toFixed(2)} * var(--u)))`;
  };

  const flow = whileVisible(card, (seconds) => {
    power = Math.min(1, power + seconds / EASE_IN);
    shift += SPEED * power * seconds;
    wait += seconds;
    if (wait > PRICE_SECONDS) {
      wait = 0;
      target = basePrice + gsap.utils.random(-PRICE_RANGE, PRICE_RANGE);
    }
    current += (target - current) * Math.min(1, seconds * 3);
    price.textContent = format.format(current);
    badge.textContent = `${(basePercent + (current - basePrice) / 50).toFixed(2)}%`;
    draw();
  });

  return {
    start: flow.start,
    stop: () => {
      flow.stop();
      shift = power = 0;
      draw();
      badge.style.transform = '';
      [price.textContent, badge.textContent] = texts;
    },
  };
};
