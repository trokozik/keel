import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Без href пункт лишається текстом: сторінки, на яку він веде, ще немає
const optionalLink = z.object({ label: z.string(), href: z.string().optional() });

// Очищене в адмінці поле може прийти як '' або null: це те саме, що немає значення
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' || value === null ? undefined : value), schema.optional());

// Зображення з адмінки: файл у public/images, шлях без base. На сторінці — через publicImage()
const publicImage = z.object({ src: z.string().startsWith('/images/'), alt: z.string().default('') });

// Години дзвінків одного дня, «ГГ:ХХ». Порожній список — вихідний
const hours = z
  .array(z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/))
  .nullish()
  .transform((list) => list ?? []);

// Один JSON у src/content/ = одна колекція зі своєю схемою.
const file = (name: string) => glob({ pattern: `${name}.json`, base: './src/content' });

export const collections = {
  site: defineCollection({
    loader: file('site'),
    schema: z.object({
      lang: z.string(),
      locale: z.string(),
      name: z.string(),
      title: z.string(),
      description: z.string(),
      skipLink: z.string(),
      themeColor: z.string(),
      // Google Apps Script, який записує заявки в таблицю й надсилає в Telegram
      leadsEndpoint: z.url(),
      socialImage: publicImage,
    }),
  }),
  header: defineCollection({
    loader: file('header'),
    schema: ({ image }) => {
      const link = z.object({ label: z.string(), href: z.string() });
      return z.object({
        logo: z.object({ src: image(), alt: z.string(), href: z.string() }),
        navLabel: z.string(),
        menuLabel: z.string(),
        nav: z.array(link.extend({ active: z.boolean().optional() })),
        login: optionalLink,
        cta: link,
      });
    },
  }),
  menu: defineCollection({
    loader: file('menu'),
    schema: z.object({ label: z.string(), close: z.string() }),
  }),
  hero: defineCollection({
    loader: file('hero'),
    schema: ({ image }) =>
      z.object({
        titleLight: z.string(),
        title: z.string(),
        subtitle: z.string(),
        cta: z.object({ label: z.string(), href: z.string() }),
        text: z.string(),
        image: z.object({ src: image(), alt: z.string() }),
        cardsLabel: z.string(),
        confidence: z.object({
          title: z.string(),
          value: z.string(),
          label: z.string(),
          badge: z.string(),
          legend: z.array(z.string()).length(3),
        }),
        runway: z.object({
          title: z.string(),
          value: z.string(),
          label: z.string(),
          badge: z.string(),
        }),
      }),
  }),
  dashboard: defineCollection({
    loader: file('dashboard'),
    schema: ({ image }) => {
      const tile = z.object({ title: z.string(), value: z.string(), text: z.string() });
      return z.object({
        screen: z.object({
          label: z.string(),
          team: z.array(image()),
          more: z.string(),
          user: image(),
          addManager: z.string(),
          addScenario: z.string(),
          tabs: z.array(z.string()),
          // Які показники й у якому порядку: підписи з forecast.json
          kpis: z.array(z.string()),
        }),
        tiles: z.object({
          label: z.string(),
          market: tile.extend({ badge: z.string() }),
          health: tile,
          cash: tile,
        }),
      });
    },
  }),
  integrations: defineCollection({
    loader: file('integrations'),
    schema: z.object({
      text: z.string(),
      // mobileWidth: ширина на телефоні в rem, якщо там логотип менший, ніж у файлі
      logos: z.array(publicImage.extend({ mobileWidth: optional(z.number()) })),
    }),
  }),
  forecast: defineCollection({
    loader: file('forecast'),
    schema: () => {
      const link = z.object({ label: z.string(), href: z.string() });
      return z.object({
        eyebrow: z.string(),
        titleLight: z.string(),
        title: z.string(),
        text: z.string(),
        card: z.object({
          title: z.string(),
          amount: z.string(),
          cents: z.string(),
          updated: z.string(),
          sync: z.string(),
          kpis: z.array(
            z.object({
              value: z.string(),
              label: z.string(),
              change: z.string().optional(),
              trend: z.enum(['good', 'bad']).optional(),
            }),
          ),
        }),
        feature: z.object({
          eyebrow: z.string(),
          title: z.string(),
          text: z.string(),
          bullets: z.array(z.string()),
          cta: link,
          link,
        }),
      });
    },
  }),
  health: defineCollection({
    loader: file('health'),
    schema: ({ image }) =>
      z.object({
        eyebrow: z.string(),
        titleLight: z.string(),
        title: z.string(),
        bullets: z.array(z.string()),
        // video: та сама картинка в русі, з папки public. HEVC легший, H.264 для браузерів без нього
        image: z.object({ src: image(), video: z.object({ hevc: z.string(), h264: z.string() }), alt: z.string() }),
        text: z.string(),
        chart: z.object({
          title: z.string(),
          text: z.string(),
          status: z.string(),
          points: z.array(z.object({ value: z.string(), label: z.string() })).length(5),
          bands: z.array(
            z.object({
              tone: z.enum(['low', 'mid', 'high']),
              ticks: z.array(z.string()),
              bars: z.array(z.number()),
            }),
          ),
        }),
      }),
  }),
  advice: defineCollection({
    loader: file('advice'),
    schema: () => {
      const card = z.object({
        question: z.string(),
        value: z.string(),
        label: z.string(),
        legend: z.array(z.string()).length(3),
      });
      return z.object({
        eyebrow: z.string(),
        title: z.string(),
        text: z.string(),
        bullets: z.array(z.string()),
        previewLabel: z.string(),
        tools: card,
        confidence: card.extend({ badge: z.string() }),
      });
    },
  }),
  timing: defineCollection({
    loader: file('timing'),
    schema: ({ image }) =>
      z.object({
        eyebrow: z.string(),
        lead: z.string(),
        title: z.string(),
        text: z.string(),
        bullets: z.array(z.string()),
        image: z.object({ src: image(), alt: z.string() }),
        invoices: z.object({
          title: z.string(),
          status: z.string(),
          columns: z.array(z.string()).length(5),
          rows: z.array(
            z.object({
              customer: z.string(),
              due: z.string(),
              predicted: z.string(),
              amount: z.string(),
              confidence: z.string(),
              trend: z.enum(['good', 'bad']),
            }),
          ),
          note: z.string(),
        }),
      }),
  }),
  testimonial: defineCollection({
    loader: file('testimonial'),
    schema: z.object({
      // **Текст між подвійними зірочками** стає напівжирним
      quote: z.string(),
      name: z.string(),
      role: z.string(),
      photo: publicImage,
      cta: z.object({ label: z.string(), href: z.string() }),
    }),
  }),
  'not-found': defineCollection({
    loader: file('not-found'),
    schema: ({ image }) =>
      z.object({
        pageTitle: z.string(),
        title: z.string(),
        cta: z.object({ label: z.string(), href: z.string() }),
        image: z.object({ src: image(), alt: z.string() }),
      }),
  }),
  booking: defineCollection({
    loader: file('booking'),
    schema: ({ image }) => z.object({
      label: z.string(),
      close: z.string(),
      questions: z.object({
        step: z.string(),
        title: z.string(),
        text: z.string(),
        name: z.object({ label: z.string(), placeholder: z.string() }),
        phone: z.object({ label: z.string(), placeholder: z.string() }),
        email: z.object({ label: z.string(), placeholder: z.string() }),
        accounting: z.object({ label: z.string(), options: z.array(z.string()).min(1) }),
        note: z.string(),
        submit: z.string(),
        footnote: z.string(),
      }),
      time: z.object({
        step: z.string(),
        title: z.string(),
        text: z.string(),
        // Звичайний тиждень: години дзвінків за часом офісу
        schedule: z.object({
          monday: hours,
          tuesday: hours,
          wednesday: hours,
          thursday: hours,
          friday: hours,
          saturday: hours,
          sunday: hours,
        }),
        // Окремі дати: інші години, ніж у звичайному тижні, або вихідний
        dates: z
          .array(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), slots: hours }))
          .nullish()
          .transform((list) => list ?? []),
        // На скільки календарних днів наперед можна записатися
        daysAhead: z.number().int().min(1).max(365),
        previous: z.string(),
        next: z.string(),
        // Пояс офісу: у ньому записано schedule і час заявок у таблиці. Для Києва пиши Europe/Kiev: стару назву розуміють усі браузери
        timeZone: z.string(),
        note: z.string(),
        zoneLabel: z.string(),
        zones: z.array(z.object({ id: z.string(), label: z.string() })),
        submit: z.string(),
        back: z.string(),
        sending: z.string(),
        // Чекбокс: замість одного часу можна запропонувати три
        several: z.object({ label: z.string(), progress: z.string(), submit: z.string() }),
      }),
      booked: z.object({
        step: z.string(),
        image: z.object({ src: image(), alt: z.string() }),
        summary: z.string(),
        done: z.string(),
        reschedule: z.string(),
      }),
    }),
  }),
  // Повідомлення форм: запис на демо й підписка
  messages: defineCollection({
    loader: file('messages'),
    schema: () => {
      const booked = z.object({ status: z.string(), title: z.string(), text: z.string() });
      return z.object({
        booking: z.object({
          name: z.string(),
          phone: z.string(),
          email: z.string(),
          failure: z.string(),
          // Цей час щойно забронював хтось інший
          taken: z.string(),
          booked,
          // Коли людина запропонувала три варіанти часу
          several: booked,
        }),
        newsletter: z.object({ error: z.string(), success: z.string(), failure: z.string() }),
      });
    },
  }),
  pricing: defineCollection({
    loader: file('pricing'),
    schema: ({ image }) =>
      z.object({
        eyebrow: z.string(),
        titleLight: z.string(),
        title: z.string(),
        text: z.string(),
        billing: z.object({
          label: z.string(),
          monthly: z.string(),
          annually: z.string(),
          // Відсоток на перемикачі. Сума «Save $…» рахується з цін
          discount: optional(z.number()),
          saving: z.string(),
          currency: z.string(),
          // Замість ціни, якщо її немає
          custom: z.string(),
          interval: z.object({ monthly: z.string(), annually: z.string() }),
        }),
        reviews: z.object({
          avatars: z.array(z.object({ src: image(), alt: z.string() })),
          rating: z.string(),
          ratingLabel: z.string(),
          text: z.string(),
        }),
        plans: z.array(
          z.object({
            name: z.string(),
            badge: optional(z.string()),
            price: z
              .object({ monthly: optional(z.number()), annually: optional(z.number()) })
              .nullish()
              .transform((price) => price ?? {}),
            text: z.string(),
            features: z.array(z.string()),
            cta: z.object({ label: z.string(), href: z.string() }),
          }),
        ),
      }),
  }),
  footer: defineCollection({
    loader: file('footer'),
    schema: ({ image }) => {
      const link = z.object({ label: z.string(), href: z.string() });
      const picture = z.object({ src: image(), alt: z.string() });
      const social = picture.extend({ href: optional(z.url()) });
      return z.object({
        logo: picture.extend({ href: z.string() }),
        tagline: z.string(),
        newsletter: z.object({
          label: z.string(),
          placeholder: z.string(),
          submit: z.string(),
          sending: z.string(),
        }),
        social: z.object({ youtube: social, instagram: social, facebook: social, linkedin: social }),
        legal: z.string(),
        title: z.string(),
        text: z.string(),
        cta: link,
        image: picture,
        columns: z.array(z.object({ title: z.string(), links: z.array(optionalLink) })),
      });
    },
  }),
};
