import type { Lang, UIStrings } from './types';

export type { Lang, OwnershipStage, UIStrings, HomeStrings } from './types';

export const defaultLang: Lang = 'en';

/** Language names, each written in its own language. */
export const languages: Record<Lang, string> = {
  en: 'English',
  es: 'Español',
};

/** BCP 47 tags for og:locale and similar. */
export const locales: Record<Lang, string> = {
  en: 'en_US',
  es: 'es_AR',
};

export const contact = {
  email: 'carlosrnoguez@gmail.com',
  linkedin: 'https://www.linkedin.com/in/carlos-noguez/',
  github: 'https://github.com/CarlosNoguez',
  /** Path inside the site; pass through assetPath() before using as href. */
  cvFile: '/Carlos_Noguez_Resume_2026.pdf',
} as const;

export const ui: Record<Lang, UIStrings> = {
  en: {
    skipToContent: 'Skip to content',
    homeLinkLabel: 'Carlos Noguez, home',
    languageNavLabel: 'Language',
    otherLanguageName: languages.es,
    darkThemeLabel: 'Dark theme',
    footer: {
      contactNavLabel: 'Contact',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      cv: 'CV (PDF)',
      copyright: '© 2026 Carlos Noguez',
    },
    nav: {
      label: 'Main',
      projects: 'Projects',
      ai: 'AI',
      experience: 'Experience',
      contact: 'Contact',
      downloadCv: 'Download CV',
    },
    common: {
      backToHome: 'Back to home',
      nextCaseStudy: 'Next case study',
      visitWebsite: 'Visit the website',
      opensInNewTab: ' (opens in a new tab)',
      emailSuffix: ' (email)',
      copyEmail: 'Copy email',
      copied: 'Copied',
      copyFailed: 'Email selected, copy it',
    },
    worlds: {
      eight: {
        homeAlt:
          'Eight home screen, in Spanish: “¿Necesitás que alguien te escuche?” (Do you need someone to listen?) with a “Hablar ahora” (Talk now) button.',
        chatAlt:
          'Eight chat screen, in Spanish: “Hoy fue un día pesado. ¿Te puedo contar?” (Today was a rough day. Can I tell you about it?), the listener’s reply, and the countdown at 07:54.',
        switchLabel: 'See both sides of a talk',
        talk: 'Talk',
        listen: 'Listen',
        talkNote: 'You talk: eight minutes to say what’s on your mind. Each message is checked before it arrives.',
        listenNote: 'You listen: eight minutes to be there for someone. Each message is checked before it arrives.',
      },
      sebox: {
        windowAlt:
          'SeBox Pro main window: Lock, Unlock and Panic buttons, and the options applied while locked, such as cutting the network.',
        switchLabel: 'Try the two SeBox states',
        lock: 'Lock',
        unlock: 'Unlock',
        lockedNote: 'Locked: the network is cut while you test. Whatever tries to get out bounces.',
        unlockedNote: 'Unlocked: what the program left is reviewed and the bad part discarded. Then the network comes back.',
        limit: 'Reduces risk, doesn’t remove it.',
      },
    },
  },
  es: {
    skipToContent: 'Ir al contenido',
    homeLinkLabel: 'Carlos Noguez, inicio',
    languageNavLabel: 'Idioma',
    otherLanguageName: languages.en,
    darkThemeLabel: 'Tema oscuro',
    footer: {
      contactNavLabel: 'Contacto',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      cv: 'CV (PDF)',
      copyright: '© 2026 Carlos Noguez',
    },
    nav: {
      label: 'Principal',
      projects: 'Proyectos',
      ai: 'IA',
      experience: 'Experiencia',
      contact: 'Contacto',
      downloadCv: 'Descargar CV',
    },
    common: {
      backToHome: 'Volver al inicio',
      nextCaseStudy: 'Siguiente case study',
      visitWebsite: 'Visitar el sitio',
      opensInNewTab: ' (se abre en una pestaña nueva)',
      emailSuffix: ' (correo)',
      copyEmail: 'Copiar email',
      copied: 'Copiado',
      copyFailed: 'Email seleccionado, copialo',
    },
    worlds: {
      eight: {
        homeAlt: 'Pantalla de inicio de Eight: “¿Necesitás que alguien te escuche?” con el botón Hablar ahora.',
        chatAlt:
          'Pantalla de chat de Eight: “Hoy fue un día pesado. ¿Te puedo contar?”, la respuesta de quien escucha y la cuenta regresiva en 07:54.',
        switchLabel: 'Mirá los dos lados de una charla',
        talk: 'Hablar',
        listen: 'Escuchar',
        talkNote: 'Hablás vos: ocho minutos para contar lo que te pasa. Cada mensaje se revisa antes de llegar.',
        listenNote: 'Escuchás vos: ocho minutos para acompañar a alguien. Cada mensaje se revisa antes de llegar.',
      },
      sebox: {
        windowAlt:
          'Ventana principal de SeBox Pro: botones Bloquear, Desbloquear y Pánico, y las opciones que se aplican al bloquear, como cortar la red.',
        switchLabel: 'Probá los dos estados de SeBox',
        lock: 'Bloquear',
        unlock: 'Desbloquear',
        lockedNote: 'Bloqueado: la red queda cortada mientras probás. Lo que intenta salir, rebota.',
        unlockedNote: 'Desbloqueado: se revisa lo que dejó el programa y se descarta lo malo. Después vuelve la red.',
        limit: 'Reduce el riesgo, no lo elimina.',
      },
    },
  },
};

export function t(lang: Lang): UIStrings {
  return ui[lang];
}

export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'es' : 'en';
}

/** Site base without trailing slash: '/Portfolio' (or '' when served at root). */
const BASE = (import.meta.env?.BASE_URL ?? '/Portfolio/').replace(/\/+$/, '');

/** Splits '/work/eight/#decisions' into ['/work/eight/', '#decisions']. */
function splitSuffix(path: string): [string, string] {
  const i = path.search(/[?#]/);
  return i === -1 ? [path, ''] : [path.slice(0, i), path.slice(i)];
}

/**
 * Builds an internal page URL: base + optional '/es' + path, always with a
 * trailing slash. Query strings and hashes are kept.
 *   localizedPath('es', '/work/eight/') => '/Portfolio/es/work/eight/'
 *   localizedPath('en', '/')            => '/Portfolio/'
 *   localizedPath('en', '/#contact')    => '/Portfolio/#contact'
 */
export function localizedPath(lang: Lang, path = '/'): string {
  const [pathname, suffix] = splitSuffix(path);
  const segments = [BASE, lang === defaultLang ? '' : lang, pathname]
    .map((s) => s.replace(/^\/+|\/+$/g, ''))
    .filter(Boolean);
  const joined = '/' + segments.join('/');
  return (joined === '/' ? '/' : joined + '/') + suffix;
}

/** URL of a static file in public/ (no trailing slash, no language prefix). */
export function assetPath(file: string): string {
  return `${BASE}/${file.replace(/^\/+/, '')}`;
}

/** Strips the base and language prefix: '/Portfolio/es/work/eight/' => '/work/eight/'. */
export function stripLangPath(pathname: string): { lang: Lang; path: string } {
  let rest = pathname;
  if (BASE && (rest === BASE || rest.startsWith(BASE + '/'))) rest = rest.slice(BASE.length);
  if (!rest.startsWith('/')) rest = '/' + rest;
  const match = rest.match(/^\/es(\/|$)/);
  if (match) return { lang: 'es', path: rest.slice(3) || '/' };
  return { lang: 'en', path: rest };
}

/** Language of a pathname like '/Portfolio/es/...'. */
export function getLangFromPath(pathname: string): Lang {
  return stripLangPath(pathname).lang;
}

/** The same page in the other language. */
export function altLangPath(currentPathname: string): string {
  const { lang, path } = stripLangPath(currentPathname);
  return localizedPath(otherLang(lang), path);
}
