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
        'I run AI agents the way I’d run a team: I define, split the work, verify and decide. This is how I built Eight and SeBox.',
      tabsLabel: 'Stages of the process',
      loopLabel: 'Fixes',
      replay: 'Replay',
      stages: [
        {
          id: 'define',
          label: 'Spec',
          title: 'I define what gets built',
          body: 'Every project starts with the spec, the limits and the acceptance criteria. In Eight, that’s a full requirements document and more than 20 written architecture decisions.',
        },
        {
          id: 'split',
          label: 'Agents',
          title: 'Each agent gets a closed brief',
          body: 'I split the work into bounded tasks with a clear definition of done. SeBox’s security audit, for example, was divided among agents by area.',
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
          body: 'Eight runs 1,780 automated tests. In SeBox, the attack simulator I designed found five serious gaps that the unit tests had missed.',
        },
        {
          id: 'decide',
          label: 'Decision',
          title: 'I make the call',
          body: 'I approve, correct or discard. The architecture, the trade-offs and what ships are my decisions.',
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
        'Orquesto agentes de IA como a un equipo: defino, reparto, verifico y decido. Así construí Eight y SeBox.',
      tabsLabel: 'Etapas del proceso',
      loopLabel: 'Correcciones',
      replay: 'Ver de nuevo',
      stages: [
        {
          id: 'define',
          label: 'Spec',
          title: 'Defino qué se construye',
          body: 'Cada proyecto arranca con la spec, los límites y los criterios de aceptación. En Eight son un documento de requisitos completo y más de 20 decisiones de arquitectura por escrito.',
        },
        {
          id: 'split',
          label: 'Agentes',
          title: 'Cada agente recibe un encargo cerrado',
          body: 'Divido el trabajo en tareas acotadas, con un criterio claro de terminado. La auditoría de seguridad de SeBox, por ejemplo, se repartió entre agentes por área.',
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
          body: 'Eight corre 1.780 tests automatizados. En SeBox, el atacante simulado que diseñé encontró cinco huecos graves que las pruebas unitarias no habían visto.',
        },
        {
          id: 'decide',
          label: 'Decisión',
          title: 'Decido yo',
          body: 'Apruebo, corrijo o descarto. La arquitectura, los trade-offs y lo que se entrega son decisiones mías.',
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
