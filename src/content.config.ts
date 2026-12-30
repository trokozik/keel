import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Без href пункт лишається текстом: сторінки, на яку він веде, ще немає
const optionalLink = z.object({ label: z.string(), href: z.string().optional() });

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
      socialImage: z.object({
        src: z.string(),
        alt: z.string(),
        width: z.number(),
        height: z.number(),
      }),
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
    schema: ({ image }) =>
      z.object({
        text: z.string(),
        logos: z.array(z.object({ src: image(), alt: z.string() })),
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
        image: z.object({ src: image(), alt: z.string() }),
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
    schema: ({ image }) =>
      z.object({
        quote: z.array(z.object({ text: z.string(), strong: z.boolean().default(false) })),
        name: z.string(),
        role: z.string(),
        photo: z.object({ src: image(), alt: z.string() }),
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
        name: z.object({ label: z.string(), placeholder: z.string(), error: z.string() }),
        phone: z.object({ label: z.string(), placeholder: z.string(), error: z.string() }),
        email: z.object({ label: z.string(), placeholder: z.string(), error: z.string() }),
        accounting: z.object({ label: z.string(), options: z.array(z.string()) }),
        note: z.string(),
        submit: z.string(),
        footnote: z.string(),
      }),
      time: z.object({
        step: z.string(),
        title: z.string(),
        text: z.string(),
        // Вільний час по робочих днях, повторюється по колу; самі дати рахує скрипт
        days: z.array(z.array(z.string())),
        // На скільки робочих днів наперед можна записатися: 22 — це місяць
        workdays: z.number(),
        previous: z.string(),
        next: z.string(),
        selected: z.object({ day: z.number(), time: z.string() }),
        // Пояс, у якому записано days. Europe/Kiev, а не Kyiv: стару назву розуміють усі браузери
        timeZone: z.string(),
        // Пояс, у якому час заявки записується в таблицю
        leadTimeZone: z.string(),
        note: z.string(),
        zoneLabel: z.string(),
        zones: z.array(z.object({ id: z.string(), label: z.string() })),
        submit: z.string(),
        back: z.string(),
        sending: z.string(),
        failure: z.string(),
        // Чекбокс: замість одного часу можна запропонувати три
        several: z.object({ label: z.string(), progress: z.string(), submit: z.string() }),
      }),
      booked: z.object({
        step: z.string(),
        status: z.string(),
        image: z.object({ src: image(), alt: z.string() }),
        title: z.string(),
        summary: z.string(),
        text: z.string(),
        several: z.object({ status: z.string(), title: z.string(), text: z.string() }),
        done: z.string(),
        reschedule: z.string(),
      }),
    }),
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
          discount: z.string(),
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
            badge: z.string().optional(),
            price: z.object({ monthly: z.string(), annually: z.string() }),
            saving: z.string().optional(),
            interval: z.object({ monthly: z.string(), annually: z.string() }).optional(),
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
      return z.object({
        logo: picture.extend({ href: z.string() }),
        tagline: z.string(),
        newsletter: z.object({
          label: z.string(),
          placeholder: z.string(),
          submit: z.string(),
          error: z.string(),
          sending: z.string(),
          success: z.string(),
          failure: z.string(),
        }),
        social: z.array(picture.extend({ href: z.string().optional() })),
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
