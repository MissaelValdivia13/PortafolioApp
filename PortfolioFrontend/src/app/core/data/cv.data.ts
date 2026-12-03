import { Language } from '../services/i18n.service';

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  bullets: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface CvContent {
  name: string;
  location: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  githubUrl: string;
  nav: {
    home: string;
    projects: string;
    themeToLight: string;
    themeToDark: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    ctaProjects: string;
    ctaExperience: string;
    languagesLabel: string;
  };
  experience: {
    sectionTitle: string;
    sectionSubtitle: string;
    items: ExperienceItem[];
  };
  skills: {
    sectionTitle: string;
    sectionSubtitle: string;
    groups: SkillGroup[];
  };
  educationAndCerts: {
    educationTitle: string;
    institution: string;
    degree: string;
    period: string;
    focus: string;
    certsTitle: string;
    certs: string[];
  };
  featuredProjects: {
    title: string;
    subtitle: string;
    viewAll: string;
    viewDetail: string;
    featuredBadge: string;
    loading: string;
    empty: string;
    retry: string;
  };
  projectsPage: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allTechs: string;
    viewDetail: string;
    repoLink: string;
    emptyFilter: string;
  };
  projectDetail: {
    back: string;
    architectureTitle: string;
    challengesTitle: string;
    repoBtn: string;
    demoBtn: string;
    loading: string;
  };
  footer: {
    builtWith: string;
    contactNote: string;
  };
}

const EN_CV: CvContent = {
  name: 'Missael Valdivia de la Cruz',
  location: 'Guadalajara, Mexico',
  email: 'missael121303@gmail.com',
  phone: '+52 342-101-8072',
  linkedinUrl: 'https://www.linkedin.com/in/missael-valdivia-de-la-cruz-685a31309',
  githubUrl: 'https://github.com/MissaelValdivia13',
  nav: {
    home: 'Overview',
    projects: 'Projects',
    themeToLight: 'Light mode',
    themeToDark: 'Dark mode'
  },
  hero: {
    badge: '.NET & ASP.NET Core · Angular · Azure & AWS',
    title: 'Scalable .NET services & clean web applications built for production.',
    subtitle:
      'Software engineer with hands-on experience in C#, ASP.NET Core, Entity Framework Core, SQL Server, MySQL, MongoDB, RabbitMQ, Elasticsearch, and Angular/React—focused on Clean Architecture, SOLID principles, and measurable operational impact.',
    ctaProjects: 'Explore Projects',
    ctaExperience: 'Experience & Stack',
    languagesLabel: 'English (B2) · Spanish (Native)'
  },
  experience: {
    sectionTitle: 'Work Experience',
    sectionSubtitle: 'Building backend services, cloud deployments, and full-stack integrations.',
    items: [
      {
        company: 'Molex',
        role: 'Software Engineer (MES)',
        period: 'June 2026 - Present',
        bullets: [
          'Develop scalable services using ASP.NET 8 (.NET) with SOLID principles and design patterns, optimizing data access via Entity Framework, LINQ, SQL Server, and MySQL.',
          'Design secure REST and SOAP APIs (JWT, custom middleware) integrated with Azure cloud environments for high plant availability.',
          'Increased operational efficiency by 25% in data processing speed and product packaging through internal MES API development and optimization.'
        ]
      },
      {
        company: 'EPAM Systems',
        role: '.NET Developer Intern',
        period: 'July 2025 - December 2025',
        bullets: [
          'Built scalable .NET and ASP.NET Core services applying design patterns and SOLID principles.',
          'Integrated RabbitMQ for asynchronous event-driven messaging and Elasticsearch for high-performance search.',
          'Implemented REST APIs with JWT authentication, custom middleware, and FluentValidation, backed by SQL Server and MongoDB on Azure and AWS.',
          'Connected backend APIs with Angular and React frontends for end-to-end delivery.'
        ]
      },
      {
        company: 'Teteocan Technologies',
        role: 'Junior .NET Developer',
        period: 'January 2025 - June 2025',
        bullets: [
          'Developed C# and ASP.NET Core applications automating manual workflows and boosting operational efficiency.',
          'Implemented multi-cloud deployments across Azure and AWS for scalability and high availability.',
          'Reduced technical debt through Clean Code and Layered Architecture, with optimized SQL Server data access.'
        ]
      }
    ]
  },
  skills: {
    sectionTitle: 'Technical Stack',
    sectionSubtitle: 'Core technologies and tools used across backend, frontend, data, and cloud.',
    groups: [
      {
        category: 'Backend & APIs',
        items: [
          'C#',
          '.NET / ASP.NET Core',
          'REST & SOAP APIs',
          'Entity Framework & LINQ',
          'Middleware & Filters',
          'Swagger / OpenAPI',
          'SOLID & Clean Code',
          'Design Patterns',
          'Microservices & RabbitMQ',
          'Elasticsearch'
        ]
      },
      {
        category: 'Frontend & Web',
        items: ['Angular', 'React', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3 / SCSS', 'Bootstrap']
      },
      {
        category: 'Databases & Cloud',
        items: [
          'SQL Server',
          'MySQL',
          'MongoDB',
          'Azure (App Services, Functions, SQL)',
          'AWS (EC2/ECS, Lambda, RDS)',
          'Docker',
          'Git & GitHub'
        ]
      }
    ]
  },
  educationAndCerts: {
    educationTitle: 'Education',
    institution: 'Technological Institute of Ciudad Guzmán',
    degree: "Bachelor's Degree in Computer Engineering",
    period: 'August 2021 - December 2025',
    focus: 'Software development, information systems, R&D, and systems analysis.',
    certsTitle: 'Certifications & Courses',
    certs: [
      'Advanced Web APIs with ASP.NET Core 8 — LinkedIn Learning (09/2025)',
      'Containers with .NET and Docker — LinkedIn Learning (09/2025)',
      'Software Architecture: Patterns for Developers — LinkedIn Learning (08/2025)',
      'C#: Design Patterns Part 1 & Part 2 — LinkedIn Learning (08/2025)',
      'MongoDB C# Developer Path — MongoDB University (10/2025)',
      'Google Cloud Computing Foundations Certificate — Google (10/2025)'
    ]
  },
  featuredProjects: {
    title: 'Featured Projects',
    subtitle: 'Fetched live from the .NET backend API.',
    viewAll: 'All projects →',
    viewDetail: 'Architecture & challenges →',
    featuredBadge: 'Featured',
    loading: 'Loading projects from API...',
    empty: 'No projects in the database yet. Create one via the API to showcase it here.',
    retry: 'Retry'
  },
  projectsPage: {
    title: 'Projects & Architecture',
    subtitle: 'Technical breakdowns covering architectural decisions, stack, and challenges solved.',
    searchPlaceholder: 'Search by title or summary...',
    allTechs: 'All',
    viewDetail: 'View technical details',
    repoLink: 'Repository ↗',
    emptyFilter: 'No projects match your current filter.'
  },
  projectDetail: {
    back: '← Back to projects',
    architectureTitle: 'Architecture Decisions',
    challengesTitle: 'Challenges Solved',
    repoBtn: 'View on GitHub ↗',
    demoBtn: 'Live Demo ↗',
    loading: 'Loading project details...'
  },
  footer: {
    builtWith: 'Built with ASP.NET Core, Entity Framework Core, MySQL, and Angular.',
    contactNote: 'Guadalajara, Mexico · Open to .NET / Full-Stack opportunities'
  }
};

const ES_CV: CvContent = {
  name: 'Missael Valdivia de la Cruz',
  location: 'Guadalajara, México',
  email: 'missael121303@gmail.com',
  phone: '+52 342-101-8072',
  linkedinUrl: 'https://www.linkedin.com/in/missael-valdivia-de-la-cruz-685a31309',
  githubUrl: 'https://github.com/MissaelValdivia13',
  nav: {
    home: 'Inicio',
    projects: 'Proyectos',
    themeToLight: 'Modo claro',
    themeToDark: 'Modo oscuro'
  },
  hero: {
    badge: '.NET y ASP.NET Core · Angular · Azure y AWS',
    title: 'Servicios .NET escalables y aplicaciones web limpias listas para producción.',
    subtitle:
      'Ingeniero de software con experiencia práctica en C#, ASP.NET Core, Entity Framework Core, SQL Server, MySQL, MongoDB, RabbitMQ, Elasticsearch y Angular/React—enfocado en Clean Architecture, principios SOLID e impacto operativo medible.',
    ctaProjects: 'Ver Proyectos',
    ctaExperience: 'Experiencia y Stack',
    languagesLabel: 'Inglés (B2) · Español (Nativo)'
  },
  experience: {
    sectionTitle: 'Experiencia Laboral',
    sectionSubtitle: 'Desarrollo de servicios backend, despliegues en nube e integración full-stack.',
    items: [
      {
        company: 'Molex',
        role: 'Ingeniero de Software (MES)',
        period: 'Junio 2026 - Actualidad',
        bullets: [
          'Desarrollo de servicios escalables con ASP.NET 8 (.NET), principios SOLID y patrones de diseño, optimizando el acceso a datos con Entity Framework, LINQ, SQL Server y MySQL.',
          'Diseño de APIs REST y SOAP seguras (JWT, middleware personalizado) integradas con Azure para alta disponibilidad en planta.',
          'Incremento del 25% en eficiencia operativa en velocidad de procesamiento de datos y empaque mediante desarrollo y optimización de APIs MES internas.'
        ]
      },
      {
        company: 'EPAM Systems',
        role: 'Becario Desarrollador .NET (.NET Developer Intern)',
        period: 'Julio 2025 - Diciembre 2025',
        bullets: [
          'Construcción de servicios escalables en .NET y ASP.NET Core aplicando patrones de diseño y SOLID.',
          'Integración de RabbitMQ para mensajería asíncrona orientada a eventos y Elasticsearch para búsquedas de alto rendimiento.',
          'Implementación de APIs REST con autenticación JWT, middleware personalizado y FluentValidation, con SQL Server y MongoDB en Azure y AWS.',
          'Integración de servicios backend con frontends en Angular y React.'
        ]
      },
      {
        company: 'Teteocan Technologies',
        role: 'Desarrollador .NET Junior',
        period: 'Enero 2025 - Junio 2025',
        bullets: [
          'Desarrollo de aplicaciones en C# y ASP.NET Core para automatizar flujos manuales y mejorar la eficiencia operativa.',
          'Implementación de despliegues en entornos Azure y AWS asegurando escalabilidad y alta disponibilidad.',
          'Reducción de deuda técnica aplicando Clean Code y Arquitectura en Capas, junto con acceso optimizado a SQL Server.'
        ]
      }
    ]
  },
  skills: {
    sectionTitle: 'Stack Técnico',
    sectionSubtitle: 'Tecnologías y herramientas principales en backend, frontend, datos y nube.',
    groups: [
      {
        category: 'Backend y APIs',
        items: [
          'C#',
          '.NET / ASP.NET Core',
          'APIs REST y SOAP',
          'Entity Framework y LINQ',
          'Middleware y Filtros',
          'Swagger / OpenAPI',
          'SOLID y Clean Code',
          'Patrones de Diseño',
          'Microservicios y RabbitMQ',
          'Elasticsearch'
        ]
      },
      {
        category: 'Frontend y Web',
        items: ['Angular', 'React', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3 / SCSS', 'Bootstrap']
      },
      {
        category: 'Bases de Datos y Nube',
        items: [
          'SQL Server',
          'MySQL',
          'MongoDB',
          'Azure (App Services, Functions, SQL)',
          'AWS (EC2/ECS, Lambda, RDS)',
          'Docker',
          'Git y GitHub'
        ]
      }
    ]
  },
  educationAndCerts: {
    educationTitle: 'Educación',
    institution: 'Instituto Tecnológico de Ciudad Guzmán',
    degree: 'Ingeniería en Sistemas Computacionales / Informática',
    period: 'Agosto 2021 - Diciembre 2025',
    focus: 'Desarrollo de software, sistemas de información, I+D y análisis de sistemas.',
    certsTitle: 'Certificaciones y Cursos',
    certs: [
      'Advanced Web APIs with ASP.NET Core 8 — LinkedIn Learning (09/2025)',
      'Containers with .NET and Docker — LinkedIn Learning (09/2025)',
      'Software Architecture: Patterns for Developers — LinkedIn Learning (08/2025)',
      'C#: Design Patterns Part 1 & Part 2 — LinkedIn Learning (08/2025)',
      'MongoDB C# Developer Path — MongoDB University (10/2025)',
      'Google Cloud Computing Foundations Certificate — Google (10/2025)'
    ]
  },
  featuredProjects: {
    title: 'Proyectos Destacados',
    subtitle: 'Cargados en vivo desde tu API en .NET.',
    viewAll: 'Ver todos →',
    viewDetail: 'Arquitectura y retos →',
    featuredBadge: 'Destacado',
    loading: 'Cargando proyectos desde la API...',
    empty: 'Aún no hay proyectos en la base de datos. Crea uno desde tu API para verlo aquí.',
    retry: 'Reintentar'
  },
  projectsPage: {
    title: 'Proyectos y Arquitectura',
    subtitle: 'Detalle técnico con decisiones de arquitectura, stack y retos resueltos.',
    searchPlaceholder: 'Buscar por título o resumen...',
    allTechs: 'Todas',
    viewDetail: 'Ver detalle técnico',
    repoLink: 'Repositorio ↗',
    emptyFilter: 'No hay proyectos que coincidan con el filtro actual.'
  },
  projectDetail: {
    back: '← Volver a proyectos',
    architectureTitle: 'Decisiones de Arquitectura',
    challengesTitle: 'Retos Técnicos Resueltos',
    repoBtn: 'Ver en GitHub ↗',
    demoBtn: 'Demo en vivo ↗',
    loading: 'Cargando detalle del proyecto...'
  },
  footer: {
    builtWith: 'Construido con ASP.NET Core, Entity Framework Core, MySQL y Angular.',
    contactNote: 'Guadalajara, México · Abierto a oportunidades .NET / Full-Stack'
  }
};

export function getCvContent(lang: Language): CvContent {
  return lang === 'es' ? ES_CV : EN_CV;
}
