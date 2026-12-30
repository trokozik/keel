/** Блок, який зараз видно посередині екрана */
const currentBlock = () =>
  [...document.querySelectorAll<HTMLElement>('[data-block]')]
    .filter((block) => block.getBoundingClientRect().top <= innerHeight / 2)
    .at(-1)?.dataset.block ?? '';

/**
 * Звідки відкрили форму, для колонки Source.
 * data-block — назва блоку сторінки, data-source — точніша назва місця в ньому, як-от тариф.
 * Меню видно всюди, тож до нього додається поточний блок: «Header, on Pricing»
 */
export const sourceOf = (element: Element) => {
  const block = element.closest<HTMLElement>('[data-block]')?.dataset.block;
  const place = element.closest<HTMLElement>('[data-source]')?.dataset.source;
  if (block) return place ?? block;
  return place ? `${place}, on ${currentBlock()}` : '';
};
