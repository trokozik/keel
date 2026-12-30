import type { ImageOutputFormat } from 'astro';
import { readFile } from 'node:fs/promises';
import { imageMetadata } from 'astro/assets/utils';
import { withBase } from './url';

/**
 * Зображення з public/images, яке можна замінити в адмінці: адреса з base і справжні розміри файлу.
 * Якщо файлу немає, збірка зупиняється, а на сайті лишається попередня версія
 */
export const publicImage = async (src: string) => {
  const file = await readFile(`${process.cwd()}/public${decodeURI(src)}`).catch(() => {
    throw new Error(`Немає зображення public${src}`);
  });
  const { width, height, format } = await imageMetadata(new Uint8Array(file), src);
  return { src: withBase(src), width, height, format };
};

/** Спільні налаштування великих картинок для <Picture>: AVIF, а для старих браузерів WebP */
export const photo: { formats: ImageOutputFormat[]; fallbackFormat: ImageOutputFormat; quality: number } = {
  formats: ['avif'],
  fallbackFormat: 'webp',
  quality: 60,
};
