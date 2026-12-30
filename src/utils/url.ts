/** Додає base з astro.config до шляху від кореня сайту. Якорі й повні адреси не змінює */
export const withBase = (path: string) =>
  path.startsWith('/') ? import.meta.env.BASE_URL.replace(/\/$/, '') + path : path;
