import { gsap } from 'gsap';
import { whileVisible } from './motion';

/** Швидкість хвилі в пікселях макета за секунду */
const SPEED = 30;
/** За скільки секунд нерухомий графік розганяється */
const EASE_IN = 2;
/** Курсор: на скільки пікселів макета підростають стовпчики і як широко */
const LIFT = 36;
const REACH = 42;

/** Стовпчики індексу здоров'я дихають хвилею, що безперервно пливе вліво. Шкала й підписи стоять на місці */
export const createHealthFlow = (card: HTMLElement) => {
  const rects = [...card.querySelectorAll<SVGRectElement>('.bar')];
  const read = (rect: SVGRectElement, name: string) => Number(rect.getAttribute(name));
  const bars = rects.map((rect) => ({ rect, x: read(rect, 'x'), height: read(rect, 'height') }));
  const floor = read(rects[0], 'y') + bars[0].height;
  // Найвищий стовпчик тримає підпис 77%, тож не рухається
  const peak = Math.max(...bars.map((bar) => bar.height));
  const moving = bars.filter((bar) => bar.height < peak);

  const chart = card.querySelector<SVGSVGElement>('.health__bars')!;
  const width = chart.viewBox.baseVal.width;

  let shift = 0;
  let power = 0;
  let hovered = false;
  let pointer = 0;
  let center = 0;
  let lift = 0;

  const draw = () =>
    moving.forEach(({ rect, x, height }) => {
      const w = x + shift;
      const current = height * (1 + power * (0.1 * Math.sin(w / 62) + 0.06 * Math.sin(w / 23))) + lift * LIFT * Math.exp(-(((x - center) / REACH) ** 2));
      rect.setAttribute('y', (floor - current).toFixed(2));
      rect.setAttribute('height', current.toFixed(2));
    });

  const flow = whileVisible(card, (seconds) => {
    power = Math.min(1, power + seconds / EASE_IN);
    shift += SPEED * seconds;
    // Пагорб м'яко наздоганяє курсор і так само м'яко опадає
    center += (pointer - center) * Math.min(1, seconds * 10);
    lift += ((hovered ? 1 : 0) - lift) * Math.min(1, seconds * 6);
    draw();
  });

  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    const box = chart.getBoundingClientRect();
    pointer = gsap.utils.clamp(0, width, ((event.clientX - box.left) / box.width) * width);
    if (lift < 0.02) center = pointer;
    hovered = true;
  };
  const leave = () => {
    hovered = false;
  };

  return {
    start: () => {
      flow.start();
      card.addEventListener('pointermove', move);
      card.addEventListener('pointerleave', leave);
    },
    stop: () => {
      flow.stop();
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerleave', leave);
      hovered = false;
      shift = power = lift = 0;
      draw();
    },
  };
};
