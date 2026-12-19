/**
 * Shared site link registry.
 *
 * To enable a section or social profile, replace `null` with its URL.
 * Page markup and behaviour do not need to change.
 * The current PDF is the original Russian edition; keep its published URL.
 */
export const SITE_LINKS = Object.freeze({
  home: '/',
  literature: '/literature.html',
  about: '/about.html',
  concept: '/concept.html',
  contact: '/contact.html',
  book: '/book.html',
  brain: '/brain.html',
  born: '/born.html',
  relationships: '/relationships.html',

  synairgy: 'https://synairgy.ai',
  music: null,
  youtube: null,
  visuals: null,

  reversePoetry: null,
  essays: null,
  languageEditions: null,

  businessEmail: 'mailto:mail@404dream.info',
  supportEmail: 'mailto:support@404dream.info',
  telegram: 'https://t.me/t_404dream',
  instagram: 'https://www.instagram.com/404dream.info',
  tiktok: 'https://www.tiktok.com/@404dream.info',
  threads: 'https://www.threads.com/@404dream.info?invite=0',
  facebook: null,
  x: null,

  bookPdf: './books/for_peoples/Бог_в_нейронах_-_Даниил_Лауреанти_RU.pdf',
  practicum: null,
  guidesAudio: null,
  challenge: null
});
