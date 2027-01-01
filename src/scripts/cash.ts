import { gsap } from 'gsap';
import { flipDigits, resetDigits } from './digits';
import { whileVisible } from './motion';

/** Пауза між змінами в секундах і найбільше відхилення від справжньої суми в доларах */
const PAUSE = [3, 4];
const RANGE = 400;

/** Сума час від часу трохи змінюється, ніби щойно надійшов платіж */
export const createCashFlow = (amount: HTMLElement) => {
  const digits = [...amount.querySelectorAll<HTMLElement>('.digit__value')];
  const text = digits.map((digit) => digit.textContent).join('');
  const base = Number(text.replace(/[^\d.]/g, ''));
  const format = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pause = () => gsap.utils.random(PAUSE[0], PAUSE[1]);
  let wait = pause();

  const flow = whileVisible(amount, (seconds) => {
    wait -= seconds;
    if (wait > 0) return;
    wait = pause();
    const next = `$${format.format(base + gsap.utils.random(-RANGE, RANGE))}`;
    if (next.length === text.length) flipDigits(digits, next);
  });

  return {
    start: flow.start,
    stop: () => {
      flow.stop();
      resetDigits(digits, text);
    },
  };
};
