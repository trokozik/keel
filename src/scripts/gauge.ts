import { flipDigits, resetDigits } from './digits';
import { whileVisible } from './motion';

/** Дуги графіка: кути в градусах, 180 = лівий край, 270 = верх */
export const ARCS = [
  [180, 201.6],
  [203.1, 257],
  [258.7, 360.7],
];

export const arc = (from: number, to: number) => {
  const point = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return `${(156 + 152.9 * Math.cos(rad)).toFixed(2)} ${(156 + 152.9 * Math.sin(rad)).toFixed(2)}`;
  };
  return `M${point(from)}A152.9 152.9 0 0 1 ${point(to)}`;
};

/** Один вдих і видих у секундах, найбільший приріст у відсотках */
const PERIOD = 8;
const GROWTH = 1.8;
/** Один відсоток на півколі */
const DEGREES = 1.8;

/** Зелена дуга ледь помітно росте й спадає, цифра змінюється разом із нею */
export const createGaugeFlow = (card: HTMLElement) => {
  const [, middle, accent] = card.querySelectorAll('.gauge__arc');
  const digits = [...card.querySelectorAll<HTMLElement>('.digit__value')];
  const text = digits.map((digit) => digit.textContent).join('');
  const base = parseInt(text, 10);
  let time = 0;
  let shown = text;

  const draw = (growth: number) => {
    const shift = growth * DEGREES;
    middle.setAttribute('d', arc(ARCS[1][0], ARCS[1][1] - shift));
    accent.setAttribute('d', arc(ARCS[2][0] - shift, ARCS[2][1]));
  };

  const flow = whileVisible(card, (seconds) => {
    time = (time + seconds) % PERIOD;
    const growth = (GROWTH * (1 - Math.cos((time / PERIOD) * 2 * Math.PI))) / 2;
    draw(growth);
    const next = `${base + (growth > GROWTH / 2 ? 1 : 0)}%`;
    if (next !== shown && next.length === text.length) flipDigits(digits, (shown = next));
  });

  return {
    start: flow.start,
    stop: () => {
      flow.stop();
      time = 0;
      shown = text;
      draw(0);
      resetDigits(digits, text);
    },
  };
};
