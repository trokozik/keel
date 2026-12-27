import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { rise } from './motion';

// М'яка поява при скролі. data-reveal: блок цілком, data-reveal-group: діти по черзі,
// data-reveal-title: заголовок по словах з-під маски, як H1 у Hero
const OFFSET = 30;
const DURATION = 0.6;
const STAGGER = 0.1;
/** Блок з'являється, коли його верх піднявся до 88% висоти екрана */
const START = 0.88;

gsap.registerPlugin(ScrollTrigger);

const titles = [...document.querySelectorAll<HTMLElement>('[data-reveal-title]')];
const groups = [
  ...[...document.querySelectorAll('[data-reveal]')].map((el) => [el]),
  ...[...document.querySelectorAll('[data-reveal-group]')].map((el) =>
    [...el.children].filter((child) => !child.matches('[data-reveal-title]')),
  ),
];

// Низ сторінки не доходить до 88% екрана, тому межа не далі за кінець скролу
const startOf = (trigger: Element, offset = 0) =>
  Math.min(
    trigger.getBoundingClientRect().top - offset + window.scrollY - window.innerHeight * START,
    ScrollTrigger.maxScroll(window) - 1,
  );

const span = (className: string, ...content: (Node | string)[]) => {
  const el = document.createElement('span');
  el.className = className;
  el.append(...content);
  return el;
};

/** Ділить заголовок на слова. Пробіли й переноси лишаються, нерозривний пробіл тримає слова разом */
const splitWords = (title: HTMLElement) => {
  if (!title.querySelector('.split-word')) {
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    const texts: Text[] = [];
    while (walker.nextNode()) texts.push(walker.currentNode as Text);
    texts.forEach((text) =>
      text.replaceWith(
        ...text.data.split(/([ \n]+)/).map((part) =>
          part.trim()
            ? span('split-group', ...part.split('\u00a0').flatMap((word, i) => [i ? '\u00a0' : '', span('split-word', word)]))
            : part,
        ),
      ),
    );
  }
  return [...title.querySelectorAll<HTMLElement>('.split-word')];
};

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  // scrollMarginTop: якір веде до кінцевого місця блока, а не до зсунутого
  gsap.set(groups.flat(), { opacity: 0, y: OFFSET, scrollMarginTop: OFFSET });

  groups.forEach((items) =>
    ScrollTrigger.batch(items, {
      once: true,
      start: ({ trigger }) => startOf(trigger!, OFFSET),
      onEnter: (batch) =>
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: DURATION,
          stagger: STAGGER,
          ease: 'power2.out',
          clearProps: 'transform,opacity,scrollMarginTop',
        }),
    }),
  );

  titles.forEach((title) => {
    const words = splitWords(title);
    gsap.set(title, { opacity: 0 });
    ScrollTrigger.create({
      trigger: title,
      once: true,
      start: () => startOf(title),
      onEnter: () => {
        gsap.set(title, { clearProps: 'opacity' });
        rise(words, { stagger: 0.08, duration: 0.9, bleed: 20 });
      },
    });
  });
});

document.documentElement.classList.remove('reveal-pending');
