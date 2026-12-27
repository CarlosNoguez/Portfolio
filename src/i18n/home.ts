import type { HomeStrings, Lang } from './types';

/** Home page copy. Tone: how_am_i.md (plain, technical, no invented metrics). */
export const home: Record<Lang, HomeStrings> = {
  en: {
    heroName: 'Carlos Noguez',
    heroStatement:
      'I take an unclear problem to a working product, end to end: product, architecture, backend, mobile, security and release.',
    heroSpecialty:
      'Flutter is my specialty: 6+ years shipping cross-platform products for fintech, healthcare and consumer companies.',
    heroAi: 'I orchestrate AI agents to build and review. The spec and the decisions are mine.',
    heroRole: 'Software Engineer',
    heroFocus: 'Product & Forward Deployed',
    ownershipIntro: 'What I own, from the first question to the release.',
    ownershipLabels: {
      problem: 'Problem',
      product: 'Product',
      architecture: 'Architecture',
      backend: 'Backend',
      client: 'Client',
      security: 'Security',
      release: 'Release',
    },
    projectsHeading: 'Personal projects',
    readCaseStudy: 'Read the case study',
    projectsIntro: 'Two products I built on my own, from the first idea to a working product.',
    aiBuild: {
      heading: 'How I build with AI',
      intro:
        'I run AI agents the way I’d run a team. It’s how I work every day to deliver an excellent product in little time.',
      tabsLabel: 'Stages of the process',
      loopLabel: 'Fixes',
      stages: [
        {
          id: 'define',
          label: 'Spec',
          title: 'I define what gets built',
          body: 'Before any code, I make clear what gets built, what doesn’t, and how we’ll know it’s done. Requirements and architecture decisions go in writing, with what each one costs.',
        },
        {
          id: 'split',
          label: 'Agents',
          title: 'Each agent gets a closed brief',
          body: 'I split the work into bounded tasks, each with a clear definition of done. The ones that don’t depend on each other move in parallel, and that’s where the time is won.',
        },
        {
          id: 'review',
          label: 'Review',
          title: 'Nothing passes unreviewed',
          body: 'The work is checked against the spec, and whatever falls short goes back with the reason. Agents speed up the code review; I set the bar.',
        },
        {
          id: 'test',
          label: 'Tests',
          title: 'The tests don’t negotiate',
          body: 'Every change goes through automated tests and CI before it moves on. Then I try it in the real environment, because passing in the lab isn’t enough.',
        },
        {
          id: 'release',
          label: 'Release',
          title: 'It ships in small releases',
          body: 'The decisions were made in the spec; here I confirm the result meets them and give the OK. It ships in small steps, and what I learn from real use feeds the next spec.',
        },
      ],
    },
    howIWorkHeading: 'How I work',
    howIWork: [
      {
        title: 'Say what the product will not do',
        body: 'Deciding what a product will not do saves more work than any optimization. Leaving features out removes whole categories of risk, and a limit stated early is worth more than a big promise.',
      },
      {
        title: 'Write decisions down',
        body: 'Architecture calls go into ADRs and decision tables, with what each choice costs. That lets me pick a project back up after weeks, or bring someone in, without reopening what was already settled.',
      },
      {
        title: 'Measure in the real environment',
        body: 'Passing every test in the lab proves nothing on the real machine. Each claim gets a status (measured, by design or pending), and when the platform pushes back I run a short spike before designing.',
      },
      {
        title: 'The server is the authority',
        body: 'Clients show state and send intents. The client never decides anything that affects another person or money; those rules are resolved on the server.',
      },
    ],
    experienceHeading: 'Experience',
    freelanceLabel: 'Freelance',
    presentLabel: 'Present',
    stackHeading: 'Stack',
    stack: [
      {
        layer: 'Mobile',
        items: ['Flutter', 'Dart', 'BLoC', 'Riverpod', 'GetX', 'iOS / Android', 'Flutter web', 'Desktop'],
      },
      {
        id: 'ai',
        layer: 'AI agent orchestration',
        items: [
          'Claude',
          'Cursor',
          'GitHub Copilot',
          'Multi-agent workflows',
          'Spec-driven development',
          'Agent-assisted code review',
          'I set the spec and the acceptance criteria; agents build and review.',
        ],
      },
      {
        layer: 'Backend & systems',
        items: ['NestJS', 'TypeScript', 'REST', 'WebSockets', 'C# / .NET Framework', 'Win32 via P/Invoke'],
      },
      {
        layer: 'Data & infra',
        items: ['PostgreSQL', 'Redis', 'Firebase', 'Docker', 'GitHub Actions', 'Fastlane', 'Jenkins'],
      },
      {
        layer: 'AI & machine learning',
        items: [
          'Python',
          'PyTorch',
          'FastAPI',
          'pgvector',
          'Embeddings and semantic search',
          'Transformers built from scratch',
          'Data anonymization',
        ],
      },
      {
        layer: 'Security',
        items: [
          'OWASP ASVS / MASVS reviews',
          '2FA (TOTP)',
          'Rate limiting',
          'Token rotation',
          'Threat modeling',
          'In-house attack simulation',
        ],
      },
      {
        layer: 'Delivery',
        items: [
          'CI/CD',
          'Release management on the App Store and Google Play',
          'Code review',
          'Mentoring',
          'Agile / Scrum',
        ],
      },
    ],
    contactHeading: 'Contact',
    contactBody:
      'I’m open to Forward Deployed, Software and Product Engineer roles, working remotely. Write to me.',
    downloadCv: 'Download CV',
    location: 'Córdoba, Argentina · Remote',
  },
  es: {
    heroName: 'Carlos Noguez',
    heroStatement:
      'Llevo un problema poco claro hasta un producto que funciona, de punta a punta: producto, arquitectura, backend, mobile, seguridad y release.',
    heroSpecialty:
      'Mi especialidad es Flutter: más de 6 años entregando productos multiplataforma para empresas de fintech, salud y consumo.',
    heroAi: 'Orquesto agentes de IA para construir y revisar. La spec y las decisiones son mías.',
    heroRole: 'Software Engineer',
    heroFocus: 'Product & Forward Deployed',
    ownershipIntro: 'De qué me hago cargo, desde la primera pregunta hasta el release.',
    ownershipLabels: {
      problem: 'Problema',
      product: 'Producto',
      architecture: 'Arquitectura',
      backend: 'Backend',
      client: 'Cliente',
      security: 'Seguridad',
      release: 'Release',
    },
    projectsHeading: 'Proyectos personales',
    readCaseStudy: 'Leer el case study',
    projectsIntro: 'Dos productos que construí por mi cuenta, desde la primera idea hasta un producto que funciona.',
    aiBuild: {
      heading: 'Cómo construyo con IA',
      intro:
        'Orquesto agentes de IA como a un equipo. Así opero todos los días para entregar un producto excelente en poco tiempo.',
      tabsLabel: 'Etapas del proceso',
      loopLabel: 'Correcciones',
      stages: [
        {
          id: 'define',
          label: 'Spec',
          title: 'Defino qué se construye',
          body: 'Antes de escribir código dejo claro qué se construye, qué no y cómo vamos a saber que está terminado. Los requisitos y las decisiones de arquitectura quedan por escrito, con lo que cuesta cada una.',
        },
        {
          id: 'split',
          label: 'Agentes',
          title: 'Cada agente recibe un encargo cerrado',
          body: 'Divido el trabajo en tareas acotadas, cada una con un criterio claro de terminado. Las que no dependen entre sí avanzan en paralelo, y ahí se gana el tiempo.',
        },
        {
          id: 'review',
          label: 'Revisión',
          title: 'Nada pasa sin revisión',
          body: 'El trabajo se compara con la spec, y lo que no cumple vuelve con el motivo. Los agentes aceleran la revisión de código; la vara la pongo yo.',
        },
        {
          id: 'test',
          label: 'Tests',
          title: 'Los tests no negocian',
          body: 'Cada cambio pasa por tests automáticos y CI antes de avanzar. Después lo pruebo en el entorno real, porque pasar en el laboratorio no alcanza.',
        },
        {
          id: 'release',
          label: 'Release',
          title: 'Sale en entregas chicas',
          body: 'Las decisiones ya se tomaron en la spec; acá confirmo que el resultado las cumple y doy el OK. Sale en pasos chicos, y lo que aprendo del uso real alimenta la próxima spec.',
        },
      ],
    },
    howIWorkHeading: 'Cómo trabajo',
    howIWork: [
      {
        title: 'Decir qué no va a hacer el producto',
        body: 'Decir qué no hace el producto ahorra más trabajo que cualquier optimización. Dejar funcionalidades afuera elimina categorías enteras de riesgo, y un límite dicho a tiempo vale más que una promesa grande.',
      },
      {
        title: 'Dejar las decisiones por escrito',
        body: 'Las decisiones de arquitectura van a ADRs y tablas de decisión, con lo que cuesta cada una. Así puedo retomar un proyecto después de semanas, o sumar a alguien, sin volver a discutir lo ya resuelto.',
      },
      {
        title: 'Medir en el entorno real',
        body: 'Pasar todas las pruebas en el laboratorio no prueba nada en la máquina real. Cada afirmación lleva su estado (medida, por diseño o pendiente), y cuando la plataforma no deja, hago un spike corto antes de diseñar.',
      },
      {
        title: 'El servidor es la autoridad',
        body: 'Los clientes muestran estado y envían intenciones. El cliente nunca decide algo que afecte a otra persona o al dinero; esas reglas se resuelven en el servidor.',
      },
    ],
    experienceHeading: 'Experiencia',
    freelanceLabel: 'Freelance',
    presentLabel: 'Actualidad',
    stackHeading: 'Stack',
    stack: [
      {
        layer: 'Mobile',
        items: ['Flutter', 'Dart', 'BLoC', 'Riverpod', 'GetX', 'iOS / Android', 'Flutter web', 'Escritorio'],
      },
      {
        id: 'ai',
        layer: 'Orquestación de agentes de IA',
        items: [
          'Claude',
          'Cursor',
          'GitHub Copilot',
          'Flujos multiagente',
          'Desarrollo guiado por specs',
          'Revisión de código con agentes',
          'Yo defino la spec y los criterios de aceptación; los agentes construyen y revisan.',
        ],
      },
      {
        layer: 'Backend y sistemas',
        items: ['NestJS', 'TypeScript', 'REST', 'WebSockets', 'C# / .NET Framework', 'Win32 vía P/Invoke'],
      },
      {
        layer: 'Datos e infraestructura',
        items: ['PostgreSQL', 'Redis', 'Firebase', 'Docker', 'GitHub Actions', 'Fastlane', 'Jenkins'],
      },
      {
        layer: 'IA y machine learning',
        items: [
          'Python',
          'PyTorch',
          'FastAPI',
          'pgvector',
          'Embeddings y búsqueda semántica',
          'Transformers hechos de cero',
          'Anonimización de datos',
        ],
      },
      {
        layer: 'Seguridad',
        items: [
          'Revisiones OWASP ASVS / MASVS',
          '2FA (TOTP)',
          'Rate limiting',
          'Rotación de tokens',
          'Threat modeling',
          'Simulación de ataques interna',
        ],
      },
      {
        layer: 'Entrega',
        items: ['CI/CD', 'Release management en App Store y Google Play', 'Code review', 'Mentoría', 'Agile / Scrum'],
      },
    ],
    contactHeading: 'Contacto',
    contactBody:
      'Estoy abierto a roles de Forward Deployed, Software y Product Engineer, en remoto. Escribime.',
    downloadCv: 'Descargar CV',
    location: 'Córdoba, Argentina · Remoto',
  },
};
