import type { HomeStrings, Lang } from './types';

/** Home page copy. Tone: how_am_i.md (plain, technical, no invented metrics). */
export const home: Record<Lang, HomeStrings> = {
  en: {
    heroName: 'Carlos Noguez',
    heroStatement:
      'I take an unclear problem to a working product, end to end: product, architecture, backend, mobile, security and release.',
    heroSpecialty:
      'Flutter is my specialty: 6+ years shipping cross-platform products for fintech, healthcare and consumer companies.',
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
      {
        id: 'ai',
        layer: 'AI-assisted workflow',
        items: [
          'Cursor',
          'Claude',
          'GitHub Copilot',
          'For debugging, testing, documentation and review; the decisions stay mine',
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
      {
        id: 'ai',
        layer: 'Flujo de trabajo con IA',
        items: [
          'Cursor',
          'Claude',
          'GitHub Copilot',
          'Para debugging, testing, documentación y revisión; las decisiones son mías',
        ],
      },
    ],
    contactHeading: 'Contacto',
    contactBody:
      'Estoy abierto a roles de Forward Deployed, Software y Product Engineer, en remoto. Escribime.',
    downloadCv: 'Descargar CV',
    location: 'Córdoba, Argentina · Remoto',
  },
};
