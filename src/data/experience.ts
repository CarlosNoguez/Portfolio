import type { Lang } from '../i18n/types';

export interface ExperienceItem {
  company: string;
  role: string;
  location: string;
  mode: string;
  kind: 'job' | 'freelance';
  /** 'YYYY-MM'; end null = present; both null = freelance without dates. */
  start: string | null;
  end: string | null;
  summary: string;
  highlights: string[];
  stack: string[];
  projects?: { name: string; start: string; end: string | null; highlights: string[] }[];
}

/** Newest first: start desc, ties by end desc; freelance (no dates) last. Source: CV. */
export const experience: Record<Lang, ExperienceItem[]> = {
  en: [
    {
      company: 'Clarika',
      role: 'Lead Flutter Developer',
      location: 'Argentina',
      mode: 'Hybrid',
      kind: 'job',
      start: '2026-02',
      end: null,
      summary:
        'Software factory with multiple end clients. I lead Flutter development on two client projects, Leiton and Sipssa.',
      highlights: [],
      stack: ['Flutter', 'BLoC', 'Riverpod', 'Clean Architecture', 'CI/CD', 'Unit Testing', 'Secure Storage'],
      projects: [
        {
          name: 'Leiton',
          start: '2026-02',
          end: null,
          highlights: [
            'Built a greenfield Flutter app from architecture to release, with one responsive codebase for mobile and web.',
            'Shipped file and video uploads, push notifications and a unit-tested core, and set up CI/CD that removed the manual steps from every deployment.',
          ],
        },
        {
          name: 'Sipssa',
          start: '2026-02',
          end: null,
          highlights: [
            'Added features to an existing codebase while improving its health: broader unit test coverage, automated build and deployment pipelines, and fewer regressions reaching QA.',
          ],
        },
      ],
    },
    {
      company: 'Ligo',
      role: 'Lead Flutter Developer',
      location: 'Peru',
      mode: 'Remote',
      kind: 'job',
      start: '2025-01',
      end: '2026-02',
      summary:
        'Fintech with B2C and B2B mobile banking, payment processing and card management. I led Flutter development on the mobile banking apps.',
      highlights: [
        'Took features from planning and estimation through implementation and release across the B2C and B2B banking apps.',
        'Built and maintained core banking modules (payments, card management) designed for security and performance under real transaction load.',
        'Integrated banking APIs and third-party SDKs, hardening error handling to make transactions more reliable.',
        'Led code reviews and mentored engineers, setting team-wide standards for Clean Architecture, testing and performance.',
        'Worked with design on new features, checking UX proposals against technical feasibility before development started.',
        'Drove refactoring that reduced technical debt, improved maintainability and cut build times.',
        'Shaped decisions on state management, dependency injection and modularization as the codebase and team grew.',
        'Kept the apps compliant with banking security standards: encryption, secure storage and data privacy regulations.',
      ],
      stack: [
        'Flutter',
        'BLoC',
        'Banking APIs & SDK integration',
        'Firebase (Analytics, Crashlytics, Messaging)',
        'CI/CD',
        'Unit Testing',
        'Secure Storage',
      ],
    },
    {
      company: 'Leistung Greta',
      role: 'Lead Flutter Developer',
      location: 'Argentina',
      mode: 'Hybrid',
      kind: 'job',
      start: '2024-10',
      end: '2025-03',
      summary:
        'Medical technology traceability platform that manages healthcare equipment across its lifecycle, from acquisition to disposal.',
      highlights: [
        'Refactored a legacy codebase, simplifying core logic and removing redundancy so the app was easier to maintain and extend.',
        'Built new services and fixed production bugs, improving reliability module by module.',
        'Ran release management end to end, from versioning to publishing on Google Play and the App Store.',
      ],
      stack: ['Flutter', 'Dart', 'Riverpod', 'Google Maps API', 'Refactoring', 'Unit Testing'],
    },
    {
      company: 'Ultrix Labs LLC',
      role: 'Lead Flutter Developer',
      location: 'United States',
      mode: 'Remote',
      kind: 'job',
      start: '2024-10',
      end: '2024-12',
      summary: 'Software factory with an end client in the food industry (HAMA OPCO SPV LIMITED).',
      highlights: [
        'Built and optimized an internal Flutter app for the R&D team, tuned for fast iteration.',
        'Created a shared design-system package that standardized UI components across projects.',
        'Led code reviews and gave technical guidance to a team of 2 developers.',
      ],
      stack: ['Flutter', 'Dart', 'BLoC', 'Design Systems', 'Leadership', 'Unit Testing'],
    },
    {
      company: 'Betterfly',
      role: 'Flutter Developer',
      location: 'Chile',
      mode: 'Remote',
      kind: 'job',
      start: '2024-05',
      end: '2025-01',
      summary:
        'Wellbeing platform with telemedicine, gift cards, financial health tools, insurance, fitness and mindfulness.',
      highlights: [
        'Delivered 20+ new views with their business logic across wellbeing and financial-health features in a large, multi-team codebase.',
        'Worked with designers to turn UI/UX specs into consistent, polished screens.',
        'Handled maintenance and debugging to keep the production app stable for a large user base.',
        'Reviewed and approved pull requests to keep quality consistent across many contributors.',
      ],
      stack: ['Flutter', 'Dart', 'BLoC', 'GetX', 'Unit Testing'],
    },
    {
      company: 'Geminus',
      role: 'Flutter Developer',
      location: 'Argentina',
      mode: 'Hybrid',
      kind: 'job',
      start: '2022-09',
      end: '2024-08',
      summary:
        'Software factory with multiple end clients. I worked on three of its projects: Prodismo, Senior Living EAP and Trivium.',
      highlights: [],
      stack: ['Flutter', 'Dart', 'Riverpod', 'PubNub', 'Push Notifications', 'Unit Testing', 'UI/UX Implementation'],
      projects: [
        {
          name: 'Prodismo',
          start: '2023-09',
          end: '2024-08',
          highlights: [
            'Built views and controllers with their business logic, extending the product’s core functionality.',
            'Maintained and debugged the app while growing automated test coverage.',
            'Ran code reviews with constructive feedback to keep quality and consistency high across the team.',
          ],
        },
        {
          name: 'Senior Living EAP',
          start: '2023-02',
          end: '2023-07',
          highlights: [
            'Integrated push notifications for real-time chat alerts, so people responded to new messages sooner.',
            'Worked closely with designers to implement UI/UX faithful to spec.',
          ],
        },
        {
          name: 'Trivium',
          start: '2022-11',
          end: '2023-04',
          highlights: [
            'Implemented pixel-accurate UI/UX in close collaboration with design.',
            'Handled ongoing maintenance and debugging to keep the app running smoothly in production.',
            'Delivered in-app chat and calls with PubNub, working across Flutter and React Native clients.',
          ],
        },
      ],
    },
    {
      company: 'Click&Correct',
      role: 'Flutter Developer',
      location: 'France',
      mode: 'Remote',
      kind: 'job',
      start: '2021-01',
      end: '2022-10',
      summary:
        'Task and solution management app for university students and professors, with small in-app payments, built end to end for a client who directs a French university.',
      highlights: [
        'Built the product from scratch, architecting one responsive codebase for mobile and web.',
        'Implemented file and video uploads, multi-language localization and push notifications.',
        'Integrated Stripe payments with Apple Pay and Google Pay for in-app purchases.',
        'Managed store submissions and releases on Google Play and the App Store.',
      ],
      stack: [
        'Flutter',
        'Dart',
        'BLoC',
        'Responsive Design',
        'Localization',
        'Push Notifications',
        'Stripe',
        'Unit Testing',
      ],
    },
    {
      company: 'UnoExpress',
      role: 'Flutter Developer',
      location: 'Honduras',
      mode: 'Remote',
      kind: 'freelance',
      start: null,
      end: null,
      summary: 'Package traceability for shipments between the USA and Honduras by air, sea and road.',
      highlights: [
        'Built package-traceability features for USA–Honduras shipments, supporting logistics workflows in production.',
      ],
      stack: ['Flutter', 'Dart'],
    },
  ],
  es: [
    {
      company: 'Clarika',
      role: 'Lead Flutter Developer',
      location: 'Argentina',
      mode: 'Híbrido',
      kind: 'job',
      start: '2026-02',
      end: null,
      summary:
        'Software factory con varios clientes finales. Lidero el desarrollo Flutter en dos proyectos de clientes, Leiton y Sipssa.',
      highlights: [],
      stack: ['Flutter', 'BLoC', 'Riverpod', 'Clean Architecture', 'CI/CD', 'Unit Testing', 'Secure Storage'],
      projects: [
        {
          name: 'Leiton',
          start: '2026-02',
          end: null,
          highlights: [
            'Construí una app Flutter desde cero, de la arquitectura al release, con un solo código responsive para mobile y web.',
            'Entregué subida de archivos y video, notificaciones push y un núcleo con unit tests, y armé un CI/CD que eliminó los pasos manuales de cada deploy.',
          ],
        },
        {
          name: 'Sipssa',
          start: '2026-02',
          end: null,
          highlights: [
            'Sumé funcionalidades a un código existente mientras mejoraba su salud: más cobertura de unit tests, pipelines automáticos de build y deploy, y menos regresiones llegando a QA.',
          ],
        },
      ],
    },
    {
      company: 'Ligo',
      role: 'Lead Flutter Developer',
      location: 'Perú',
      mode: 'Remoto',
      kind: 'job',
      start: '2025-01',
      end: '2026-02',
      summary:
        'Fintech de banca móvil B2C y B2B, procesamiento de pagos y gestión de tarjetas. Lideré el desarrollo Flutter de las apps de banca móvil.',
      highlights: [
        'Llevé funcionalidades desde la planificación y estimación hasta la implementación y el release en las apps bancarias B2C y B2B.',
        'Desarrollé y mantuve módulos bancarios centrales (pagos, gestión de tarjetas) pensados para seguridad y rendimiento con carga real de transacciones.',
        'Integré APIs bancarias y SDKs de terceros, reforzando el manejo de errores para que las transacciones fueran más confiables.',
        'Lideré code reviews y mentoreé ingenieros, definiendo estándares de equipo para Clean Architecture, testing y rendimiento.',
        'Trabajé con diseño en nuevas funcionalidades, validando propuestas de UX contra su viabilidad técnica antes de empezar el desarrollo.',
        'Impulsé refactors que redujeron deuda técnica, mejoraron la mantenibilidad y bajaron los tiempos de build.',
        'Definí decisiones de manejo de estado, inyección de dependencias y modularización a medida que crecían el código y el equipo.',
        'Mantuve las apps alineadas con los estándares de seguridad bancaria: cifrado, almacenamiento seguro y normativa de privacidad de datos.',
      ],
      stack: [
        'Flutter',
        'BLoC',
        'APIs bancarias e integración de SDKs',
        'Firebase (Analytics, Crashlytics, Messaging)',
        'CI/CD',
        'Unit Testing',
        'Secure Storage',
      ],
    },
    {
      company: 'Leistung Greta',
      role: 'Lead Flutter Developer',
      location: 'Argentina',
      mode: 'Híbrido',
      kind: 'job',
      start: '2024-10',
      end: '2025-03',
      summary:
        'Plataforma de trazabilidad de tecnología médica que gestiona equipamiento de salud durante todo su ciclo de vida, de la adquisición a la baja.',
      highlights: [
        'Refactoricé un código legacy, simplificando la lógica central y quitando redundancia para que la app fuera más fácil de mantener y extender.',
        'Construí servicios nuevos y resolví bugs de producción, mejorando la confiabilidad módulo por módulo.',
        'Me encargué del release de punta a punta, del versionado a la publicación en Google Play y App Store.',
      ],
      stack: ['Flutter', 'Dart', 'Riverpod', 'Google Maps API', 'Refactoring', 'Unit Testing'],
    },
    {
      company: 'Ultrix Labs LLC',
      role: 'Lead Flutter Developer',
      location: 'Estados Unidos',
      mode: 'Remoto',
      kind: 'job',
      start: '2024-10',
      end: '2024-12',
      summary: 'Software factory con un cliente final de la industria alimentaria (HAMA OPCO SPV LIMITED).',
      highlights: [
        'Construí y optimicé una app Flutter interna para el equipo de I+D, pensada para iterar rápido.',
        'Creé un paquete de design system compartido que estandarizó los componentes de UI entre proyectos.',
        'Lideré code reviews y di guía técnica a un equipo de 2 desarrolladores.',
      ],
      stack: ['Flutter', 'Dart', 'BLoC', 'Design Systems', 'Liderazgo', 'Unit Testing'],
    },
    {
      company: 'Betterfly',
      role: 'Flutter Developer',
      location: 'Chile',
      mode: 'Remoto',
      kind: 'job',
      start: '2024-05',
      end: '2025-01',
      summary:
        'Plataforma de bienestar con telemedicina, gift cards, herramientas de salud financiera, seguros, fitness y mindfulness.',
      highlights: [
        'Entregué más de 20 vistas nuevas con su lógica de negocio en funcionalidades de bienestar y salud financiera, en un código grande con varios equipos.',
        'Trabajé con diseñadores para llevar las specs de UI/UX a pantallas consistentes y cuidadas.',
        'Me ocupé del mantenimiento y debugging para mantener estable la app en producción para una base de usuarios grande.',
        'Revisé y aprobé pull requests para mantener una calidad pareja entre muchos colaboradores.',
      ],
      stack: ['Flutter', 'Dart', 'BLoC', 'GetX', 'Unit Testing'],
    },
    {
      company: 'Geminus',
      role: 'Flutter Developer',
      location: 'Argentina',
      mode: 'Híbrido',
      kind: 'job',
      start: '2022-09',
      end: '2024-08',
      summary:
        'Software factory con varios clientes finales. Trabajé en tres de sus proyectos: Prodismo, Senior Living EAP y Trivium.',
      highlights: [],
      stack: ['Flutter', 'Dart', 'Riverpod', 'PubNub', 'Push Notifications', 'Unit Testing', 'Implementación de UI/UX'],
      projects: [
        {
          name: 'Prodismo',
          start: '2023-09',
          end: '2024-08',
          highlights: [
            'Desarrollé vistas y controladores con su lógica de negocio, ampliando la funcionalidad central del producto.',
            'Mantuve y depuré la app mientras aumentaba la cobertura de tests automatizados.',
            'Hice code reviews con feedback constructivo para sostener la calidad y la consistencia del equipo.',
          ],
        },
        {
          name: 'Senior Living EAP',
          start: '2023-02',
          end: '2023-07',
          highlights: [
            'Integré notificaciones push para alertas de chat en tiempo real, para que los mensajes nuevos se respondieran antes.',
            'Trabajé de cerca con diseño para implementar UI/UX fiel a la spec.',
          ],
        },
        {
          name: 'Trivium',
          start: '2022-11',
          end: '2023-04',
          highlights: [
            'Implementé UI/UX al píxel en colaboración estrecha con diseño.',
            'Me ocupé del mantenimiento y debugging continuo para que la app funcionara bien en producción.',
            'Entregué chat y llamadas in-app con PubNub, trabajando con clientes Flutter y React Native.',
          ],
        },
      ],
    },
    {
      company: 'Click&Correct',
      role: 'Flutter Developer',
      location: 'Francia',
      mode: 'Remoto',
      kind: 'job',
      start: '2021-01',
      end: '2022-10',
      summary:
        'App de gestión de tareas y soluciones para estudiantes y profesores universitarios, con pequeños pagos in-app, construida de punta a punta para un cliente que dirige una universidad francesa.',
      highlights: [
        'Construí el producto desde cero, con la arquitectura de un solo código responsive para mobile y web.',
        'Implementé subida de archivos y video, localización a varios idiomas y notificaciones push.',
        'Integré pagos con Stripe, Apple Pay y Google Pay para compras in-app.',
        'Gestioné las publicaciones y releases en Google Play y App Store.',
      ],
      stack: [
        'Flutter',
        'Dart',
        'BLoC',
        'Diseño responsive',
        'Localización',
        'Push Notifications',
        'Stripe',
        'Unit Testing',
      ],
    },
    {
      company: 'UnoExpress',
      role: 'Flutter Developer',
      location: 'Honduras',
      mode: 'Remoto',
      kind: 'freelance',
      start: null,
      end: null,
      summary: 'Trazabilidad de paquetes para envíos entre Estados Unidos y Honduras por aire, mar y tierra.',
      highlights: [
        'Construí funcionalidades de trazabilidad de paquetes para envíos EE. UU.–Honduras, que sostienen flujos logísticos en producción.',
      ],
      stack: ['Flutter', 'Dart'],
    },
  ],
};
