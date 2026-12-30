# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Лендинг Keel. Стек: Astro, GSAP.

## Команди

- `npm run dev`: локальний сервер
- `npm run build`: перевірка типів (`astro check`) і збірка в `dist/`
- `npm run preview`: перегляд збірки

## Структура

- `src/pages/index.astro`: лише порядок секцій
- `src/components/sections/`: одна секція = один компонент
- `src/content/`: тексти й шляхи до зображень, окремий JSON на секцію; спільне для сторінки в `site.json`
- `src/content.config.ts`: схема для кожного JSON
- `src/assets/`: самі зображення
- `public/images/`: зображення з адмінки; у JSON шлях `/images/…`, на сторінці лише через `publicImage()` з `src/utils/image.ts` (додає base)
- `.pages.yml`: поля адмінки Pages CMS. Змінюєш структуру JSON, який там описаний, — онови й поля
- `src/styles/variables.css`: усі CSS-змінні

Нова секція: JSON у `src/content/`, колекція в `content.config.ts`, компонент із `getEntry()`, рядок в `index.astro`. Зразок: `Hero.astro`.

## Правила

- **Контент:** жодних текстів, `alt` чи шляхів до зображень у компонентах. Секція отримує все з файлу контенту.
- **Стилі:** кольори, шрифти й відступи лише через змінні з `variables.css`. Немає потрібного значення: спершу додай змінну.
- **Адаптив:** mobile-first. Базові стилі для мобільного, розширення лише через `@media (min-width: 48rem)`. CSS-змінні в умовах `@media` не працюють.
- **Посилання:** сторінки ще немає — пункт без `href` (не `#`).
- **GSAP:** анімація секції живе в `<script>` її компонента. Враховуй `prefers-reduced-motion`; без JS контент має лишатися видимим.
