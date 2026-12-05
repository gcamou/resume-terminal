// Sample answers for the "Ask me" section while the RAG assistant is being built.
// Every claim comes from content already published on gcamou.io, and each one cites its section.
// Voice: first person, because the assistant is Gerardo's AI twin; it is always labelled as AI.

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
