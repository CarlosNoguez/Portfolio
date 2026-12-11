import { contact } from '../i18n/ui';

/** JSON-LD Person for the home pages. */
export const personJsonLd = (description: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Carlos Noguez',
  jobTitle: 'Software Engineer',
  description,
  url: 'https://carlosnoguez.github.io/Portfolio/',
  email: `mailto:${contact.email}`,
  image: 'https://carlosnoguez.github.io/Portfolio/og/home-en.png',
  sameAs: [contact.linkedin, contact.github],
  knowsAbout: ['Flutter', 'Dart', 'Product engineering', 'Mobile development', 'NestJS', 'Software architecture'],
  address: { '@type': 'PostalAddress', addressLocality: 'Córdoba', addressCountry: 'AR' },
});
