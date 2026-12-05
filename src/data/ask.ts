// Sample answers for the "Ask me" section while the RAG assistant is being built.
// Every claim comes from content already published on gcamou.io, and each one cites its section.
// Voice: first person, because the assistant is Gerardo's AI twin; it is always labelled as AI.
// `askRolesEs` mirrors `askRoles` (same ids and structure) in Latin American Spanish.

import type { Lang } from '../i18n';

export interface AskSource {
  where: string;
  title: string;
  href: string;
}

export interface AskAnswer {
  id: string;
  question: string;
  /** Text runs; a number is a citation marker pointing at `sources[n - 1]`. */
  answer: (string | number)[];
  sources: AskSource[];
  refusal?: boolean;
}

export interface AskRole {
  id: string;
  label: string;
  answers: AskAnswer[];
}

export const askRoles: AskRole[] = [
  {
    id: 'recruiter',
    label: 'Recruiter',
    answers: [
      {
        id: 'teams',
        question: 'Have you led distributed teams?',
        answer: [
          'Yes. I have led or worked alongside teams in 14 countries, more than 40 engineers in total ',
          1,
          '. Recently: a 10-person team in Pakistan building credit-union software at Technologia Corporation ',
          2,
          ', and a 7-person team across the U.S. and Pakistan at Base22, where I own the architecture and direct releases ',
          3,
          '.',
        ],
        sources: [
          { where: 'About', title: 'Teams across 14 countries', href: '#about' },
          { where: 'Experience', title: 'Technologia Corporation · 2022–2026', href: '#experience' },
          { where: 'Experience', title: 'Base22 · 2026–present', href: '#experience' },
        ],
      },
      {
        id: 'industries',
        question: 'Which industries have you worked in?',
        answer: [
          'Seven: government, financial services and credit unions, insurance, healthcare, retail, education and manufacturing ',
          1,
          '. On the plant floor I designed the control software for glass-forming machines, with SCADA over OPC UA ',
          2,
          '.',
        ],
        sources: [
          { where: 'Home', title: 'Introduction', href: '#top' },
          { where: 'Experience', title: 'FAMA · 2016–2019', href: '#experience' },
        ],
      },
      {
        id: 'where',
        question: 'Where are you based? Do you work remotely?',
        answer: ['I am based in Arizona, USA, and I work remotely ', 1, '. My teams have spanned the Americas, Europe and Asia ', 2, '.'],
        sources: [
          { where: 'Home', title: 'Location', href: '#top' },
          { where: 'About', title: 'Teams across 14 countries', href: '#about' },
        ],
      },
    ],
  },
  {
    id: 'leader',
    label: 'Engineering leader',
    answers: [
      {
        id: 'safety',
        question: 'How do you keep AI agents safe in production?',
        answer: [
          'My agents plan, code, test and review, but a person approves every plan and every merge ',
          1,
          '. An agent only blocks merges after it reaches 90%+ agreement with human reviewers, and specialist agents check security, privacy and accessibility ',
          2,
          '.',
        ],
        sources: [
          { where: 'Scale your delivery', title: 'The lifecycle and its human gates', href: '#scale' },
          { where: 'Experience', title: 'Base22 · human-in-the-loop governance', href: '#experience' },
        ],
      },
      {
        id: 'legacy',
        question: 'Have you modernized legacy systems?',
        answer: [
          'It is the thread of my career. I led a monolith toward REST APIs and a SaaS-aligned architecture, reaching ~80% migration to Azure ',
          1,
          '. Earlier I cut deployments for 350+ customers from about a month of manual work to under an hour ',
          2,
          '.',
        ],
        sources: [
          { where: 'Experience', title: 'Technologia Corporation · 2022–2026', href: '#experience' },
          { where: 'Experience', title: 'Arte Digital · 2020–2021', href: '#experience' },
        ],
      },
      {
        id: 'clients',
        question: 'Which banks have you worked for?',
        refusal: true,
        answer: [
          'I keep client names confidential, so I won’t list them here. What I can share is the sector: I have built and modernized platforms for banks, credit unions, financial-services and insurance companies ',
          1,
          '. Happy to talk about the work itself in an interview.',
        ],
        sources: [{ where: 'Home', title: 'Introduction', href: '#top' }],
      },
    ],
  },
  {
    id: 'engineer',
    label: 'Engineer',
    answers: [
      {
        id: 'stack',
        question: 'What is your day-to-day stack?',
        answer: [
          'Mostly C# and .NET 8, ASP.NET MVC, REST APIs and Entity Framework, with React and TypeScript on the front end ',
          1,
          '. On the AI side: Claude Code, MCP, agent skills and LLM-as-judge evals ',
          2,
          '.',
        ],
        sources: [
          { where: 'Skills', title: 'Backend · Frontend', href: '#skills' },
          { where: 'Skills', title: 'Agentic AI', href: '#skills' },
        ],
      },
      {
        id: 'code',
        question: 'Do you still write code?',
        answer: ['Every day. I am an architect who never stopped writing code, and I built my agentic delivery platforms hands-on ', 1, '.'],
        sources: [{ where: 'About', title: 'An architect who never stopped writing code', href: '#about' }],
      },
    ],
  },
];

export const askRolesEs: AskRole[] = [
  {
    id: 'recruiter',
    label: 'Reclutador',
    answers: [
      {
        id: 'teams',
        question: '¿Has liderado equipos distribuidos?',
        answer: [
          'Sí. He liderado o trabajado con equipos en 14 países, más de 40 ingenieros en total ',
          1,
          '. Recientemente: un equipo de 10 personas en Pakistán que construye software para cooperativas de ahorro y crédito en Technologia Corporation ',
          2,
          ', y un equipo de 7 personas entre EE. UU. y Pakistán en Base22, donde soy responsable de la arquitectura y dirijo los releases ',
          3,
          '.',
        ],
        sources: [
          { where: 'Sobre mí', title: 'Equipos en 14 países', href: '#about' },
          { where: 'Experiencia', title: 'Technologia Corporation · 2022–2026', href: '#experience' },
          { where: 'Experiencia', title: 'Base22 · 2026–presente', href: '#experience' },
        ],
      },
      {
        id: 'industries',
        question: '¿En qué industrias has trabajado?',
        answer: [
          'En siete: gobierno, servicios financieros y cooperativas de ahorro y crédito, seguros, salud, retail, educación y manufactura ',
          1,
          '. En planta, desarrollé el software de control para máquinas formadoras de vidrio, con SCADA sobre OPC UA ',
          2,
          '.',
        ],
        sources: [
          { where: 'Inicio', title: 'Introducción', href: '#top' },
          { where: 'Experiencia', title: 'FAMA · 2016–2019', href: '#experience' },
        ],
      },
      {
        id: 'where',
        question: '¿Dónde vives? ¿Trabajas de forma remota?',
        answer: ['Vivo en Arizona, EE. UU., y trabajo de forma remota ', 1, '. Mis equipos han abarcado América, Europa y Asia ', 2, '.'],
        sources: [
          { where: 'Inicio', title: 'Ubicación', href: '#top' },
          { where: 'Sobre mí', title: 'Equipos en 14 países', href: '#about' },
        ],
      },
    ],
  },
  {
    id: 'leader',
    label: 'Líder de ingeniería',
    answers: [
      {
        id: 'safety',
        question: '¿Cómo mantienes seguros a los agentes de IA en producción?',
        answer: [
          'Mis agentes planean, programan, prueban y revisan, pero una persona aprueba cada plan y cada merge ',
          1,
          '. Un agente solo bloquea merges cuando alcanza más de 90% de coincidencia con los revisores humanos, y agentes especializados revisan seguridad, privacidad y accesibilidad ',
          2,
          '.',
        ],
        sources: [
          { where: 'Escala tu entrega', title: 'El ciclo de vida y sus puntos de control humanos', href: '#scale' },
          { where: 'Experiencia', title: 'Base22 · gobernanza con humanos en el ciclo', href: '#experience' },
        ],
      },
      {
        id: 'legacy',
        question: '¿Has modernizado sistemas legacy?',
        answer: [
          'Es el hilo conductor de mi carrera. Encabecé la evolución de un monolito hacia APIs REST y una arquitectura orientada a SaaS, con ~80% de la migración a Azure completada ',
          1,
          '. Antes, reduje los despliegues para más de 350 clientes de cerca de un mes de trabajo manual a menos de una hora ',
          2,
          '.',
        ],
        sources: [
          { where: 'Experiencia', title: 'Technologia Corporation · 2022–2026', href: '#experience' },
          { where: 'Experiencia', title: 'Arte Digital · 2020–2021', href: '#experience' },
        ],
      },
      {
        id: 'clients',
        question: '¿Para qué bancos has trabajado?',
        refusal: true,
        answer: [
          'Mantengo confidenciales los nombres de mis clientes, así que no los voy a mencionar aquí. Lo que sí puedo compartir es el sector: he construido y modernizado plataformas para bancos, cooperativas de ahorro y crédito, empresas de servicios financieros y aseguradoras ',
          1,
          '. Con gusto platicamos del trabajo en sí en una entrevista.',
        ],
        sources: [{ where: 'Inicio', title: 'Introducción', href: '#top' }],
      },
    ],
  },
  {
    id: 'engineer',
    label: 'Ingeniero',
    answers: [
      {
        id: 'stack',
        question: '¿Cuál es tu stack del día a día?',
        answer: [
          'Principalmente C# y .NET 8, ASP.NET MVC, APIs REST y Entity Framework, con React y TypeScript en el front end ',
          1,
          '. Del lado de IA: Claude Code, MCP, agent skills y evals con LLM-as-judge ',
          2,
          '.',
        ],
        sources: [
          { where: 'Habilidades', title: 'Backend · Frontend', href: '#skills' },
          { where: 'Habilidades', title: 'IA agéntica', href: '#skills' },
        ],
      },
      {
        id: 'code',
        question: '¿Todavía programas?',
        answer: ['Todos los días. Soy un arquitecto que nunca dejó de programar, y construí mis plataformas de entrega agéntica con mis propias manos ', 1, '.'],
        sources: [{ where: 'Sobre mí', title: 'Un arquitecto que nunca dejó de programar', href: '#about' }],
      },
    ],
  },
];

/** The sample Q&A for a language. */
export const getAskRoles = (lang: Lang): AskRole[] => (lang === 'es' ? askRolesEs : askRoles);
