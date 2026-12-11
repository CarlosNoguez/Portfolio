export type Lang = 'en' | 'es';

/** The seven links of the ownership line, in order. */
export type OwnershipStage =
  | 'problem'
  | 'product'
  | 'architecture'
  | 'backend'
  | 'client'
  | 'security'
  | 'release';

/** Interface strings shared by every page (header, footer, common UI). */
export interface UIStrings {
  /** Text of the skip link that jumps to #main. */
  skipToContent: string;
  /** Accessible name of the site-name link in the header (it goes home). */
  homeLinkLabel: string;
  /** Accessible name of the language-switch nav landmark. */
  languageNavLabel: string;
  /** Visible text of the link to the other language, written in that language. */
  otherLanguageName: string;
  /** Localized label of the theme toggle; aria-pressed=true means dark is on. */
  darkThemeLabel: string;
  footer: {
    /** Accessible name of the footer's contact nav. */
    contactNavLabel: string;
    linkedin: string;
    github: string;
    cv: string;
    copyright: string;
  };
  /** Header navigation (links to home sections) and the CV pill. */
  nav: {
    label: string;
    projects: string;
    experience: string;
    contact: string;
    downloadCv: string;
  };
  common: {
    backToHome: string;
    nextCaseStudy: string;
    /** Secondary link to each product's website (opens in a new tab). */
    visitWebsite: string;
    /** sr-only suffix for links that open a new tab, with its leading space. */
    opensInNewTab: string;
    /** sr-only suffix for mailto links, with its leading space. */
    emailSuffix: string;
  };
  /** Copy that belongs to the product worlds (home and case-study tops). */
  worlds: {
    eight: {
      homeAlt: string;
      chatAlt: string;
    };
    sebox: {
      windowAlt: string;
      switchLabel: string;
      lock: string;
      unlock: string;
      lockedNote: string;
      unlockedNote: string;
      limit: string;
    };
  };
}

/** Home page copy. Values live in src/i18n/home.ts (Task 3). */
export interface HomeStrings {
  heroName: string;
  heroStatement: string;
  heroSpecialty: string;
  /** The positioning line under the name: role, then focus. */
  heroRole: string;
  heroFocus: string;
  /** One line above the ownership line. */
  ownershipIntro: string;
  ownershipLabels: Record<OwnershipStage, string>;
  projectsHeading: string;
  /** One sentence under the "Personal projects" heading. */
  projectsIntro: string;
  readCaseStudy: string;
  howIWork: { title: string; body: string }[];
  howIWorkHeading: string;
  experienceHeading: string;
  freelanceLabel: string;
  presentLabel: string;
  stackHeading: string;
  /** id 'ai' marks the AI-assisted workflow layer: its last item is a note
   *  on how the tools are used, rendered under the layer, not as an item. */
  stack: { id?: 'ai'; layer: string; items: string[] }[];
  contactHeading: string;
  contactBody: string;
  downloadCv: string;
  location: string;
}
