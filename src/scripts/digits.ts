import { gsap } from 'gsap';
import { SLOW } from './motion';

/** М'яко перегортає лише ті цифри, що змінилися: стара відходить угору, нова піднімається знизу */
export const flipDigits = (digits: HTMLElement[], text: string) => {
  const changed = digits.filter((digit, i) => digit.textContent !== text[i]);
  changed.forEach((digit, order) => {
    const old = digit.cloneNode(true) as HTMLElement;
    old.dataset.oldDigit = '';
    digit.after(old);
    digit.textContent = text[digits.indexOf(digit)];
    const delay = order * 0.06;
    gsap.to(old, {
      yPercent: -35,
      opacity: 0,
      filter: 'blur(0.1em)',
      duration: 0.45,
      ease: 'power2.out',
      delay,
      onComplete: () => old.remove(),
    });
    gsap.fromTo(
      digit,
      { yPercent: 35, opacity: 0, filter: 'blur(0.1em)' },
      { yPercent: 0, opacity: 1, filter: 'blur(0em)', duration: 0.8, ease: SLOW, delay, clearProps: 'transform,opacity,filter' },
    );
  });
};

/** Одразу повертає справжній текст без анімації */
export const resetDigits = (digits: HTMLElement[], text: string) =>
  digits.forEach((digit, i) => {
    const old = digit.parentElement!.querySelectorAll('[data-old-digit]');
    gsap.killTweensOf([digit, ...old]);
    gsap.set(digit, { clearProps: 'transform,opacity,filter' });
    old.forEach((el) => el.remove());
    digit.textContent = text[i];
  });
