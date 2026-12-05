import type { Resume } from '../data/resume';

export type Tone = 'text' | 'muted' | 'pink' | 'cyan' | 'green' | 'amber' | 'red';

export interface Line {
  text: string;
  tone?: Tone;
  indent?: boolean;
  /** Optional in-page link rendered after the text. */
  href?: string;
}

export interface CommandResult {
  lines: Line[];
  clear?: boolean;
  /** Section to scroll to after printing, e.g. '#contact'. */
  scrollTo?: string;
}

const pad = (s: string, n: number) => (s.length >= n ? s + ' ' : s + ' '.repeat(n - s.length));

/** One command per page section, in page order, plus help and clear. These are the chips. */
export const COMMANDS = [
  'help',
  'about',
  'strengths',
  'platform',
  'scale',
  'ask',
  'experience',
  'skills',
  'resume',
  'fit',
  'contact',
  'clear',
] as const;
type Command = (typeof COMMANDS)[number];

/**
 * The `$ …` prompt shown above each section. Every one of them also runs in the terminal, so a
 * visitor who types what they see gets that section. Kept here so the page and the terminal
 * can't drift apart.
 */
export const sectionPrompts = (r: Resume) => ({
  about: '$ cat ~/about.md',
  strengths: '$ cat ~/what-i-bring.md',
  platform: '$ ai architect --to production',
  scale: `$ ai scale --sessions ${r.harness.scenarios.after.defaultSessions}`,
  ask: '$ ask gerardo "<your question>"',
  experience: '$ git log --oneline career',
  skills: '$ ls ~/skills',
  resume: `$ curl -LO https://${r.contact.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}${r.resumePdf.path}`,
  fit: '$ gcamou fit --job <posting-url>',
  contact: `$ mail ${r.contact.email}`,
});

const HELP: [Command, string][] = [
  ['about', 'who I am'],
  ['strengths', 'what I bring to a team'],
  ['platform', 'AI architecture, prototype to production'],
  ['scale', 'scale delivery with agentic AI'],
  ['ask', 'ask my AI twin a question'],
  ['experience', 'where I have worked'],
  ['skills', 'stack, practices and certifications'],
  ['resume', 'download the PDF'],
  ['fit', 'check your role against my experience'],
  ['contact', 'how to reach me'],
  ['clear', 'clear the screen'],
];

const notFound = (word: string): CommandResult => ({
  lines: [
    { text: `zsh: command not found: ${word}`, tone: 'red' },
    { text: "Try 'help'.", tone: 'muted' },
  ],
});

/**
 * Map what was typed to a section command. Accepts the plain command (`skills`), the
 * `gcamou <command>` CLI style (also the legacy `gcamou --skills`), and the real-looking
 * prompt shown above each section (`cat ~/about.md`, `git log --oneline career`, …),
 * with or without a leading `$ ` copied from the page.
 */
function resolve(input: string): { cmd: Command | 'sudo' | null; args: string; error?: CommandResult } {
  const text = input
    .trim()
    .replace(/^\$\s*/, '')
    .replace(/^gcamou\s+-{0,2}/i, '');
  const [word = '', ...restWords] = text.split(/\s+/);
  const w = word.toLowerCase();
  const args = restWords.join(' ');
  const a = args.toLowerCase();

  if ((COMMANDS as readonly string[]).includes(w)) return { cmd: w as Command, args };
  switch (w) {
    case 'whoami':
      return { cmd: 'about', args };
    case 'cv':
      return { cmd: 'resume', args };
    case 'cat': {
      if (/(^|\/)about(\.md)?$/.test(a)) return { cmd: 'about', args };
      if (/(^|\/)what-i-bring(\.md)?$/.test(a)) return { cmd: 'strengths', args };
      const file = args || '';
      return {
        cmd: null,
        args,
        error: { lines: [{ text: file ? `cat: ${file}: No such file or directory` : 'usage: cat <file>', tone: 'red' }, { text: 'Try: ls ~', tone: 'muted' }] },
      };
    }
    case 'ls': {
      if (/(^|\/)skills\/?$/.test(a)) return { cmd: 'skills', args };
      if (a === '' || a === '~' || a === '~/' || a === '.' || a === '-la' || a === '-a' || a === '-l') {
        return {
          cmd: null,
          args,
          error: { lines: [{ text: 'about.md    what-i-bring.md    skills/    resume.pdf', tone: 'cyan' }] },
        };
      }
      return { cmd: null, args, error: { lines: [{ text: `ls: ${args}: No such file or directory`, tone: 'red' }] } };
    }
    case 'ai': {
      if (a.startsWith('architect')) return { cmd: 'platform', args };
      if (a.startsWith('scale')) return { cmd: 'scale', args };
      return {
        cmd: null,
        args,
        error: { lines: [{ text: 'usage: ai architect --to production', tone: 'muted' }, { text: '       ai scale --sessions <n>', tone: 'muted' }] },
      };
    }
    case 'git': {
      if (a.startsWith('log')) return { cmd: 'experience', args };
      const sub = restWords[0] ?? '';
      return {
        cmd: null,
        args,
        error: { lines: [{ text: sub ? `git: '${sub}' is not a git command. See 'git log'.` : 'usage: git log --oneline career', tone: 'red' }] },
      };
    }
    case 'curl':
    case 'wget':
      if (a.includes('resume.pdf')) return { cmd: 'resume', args };
      return { cmd: null, args, error: { lines: [{ text: `${w}: try ${w} -LO https://gcamou.io/resume.pdf`, tone: 'muted' }] } };
    case 'mail':
      return { cmd: 'contact', args };
    case 'sudo':
      return { cmd: 'sudo', args };
    default:
      return { cmd: null, args, error: word ? notFound(word) : { lines: [] } };
  }
}

/** Pure command interpreter: no DOM, easy to test. */
export function runCommand(raw: string, r: Resume): CommandResult {
  const { cmd, args, error } = resolve(raw);
  if (error) return error;

  switch (cmd) {
    case 'help':
      return {
        lines: [
          { text: 'Commands:', tone: 'text' },
          ...HELP.map(([c, d]) => ({ text: `${pad(c, 12)}${d}`, indent: true })),
          { text: "Each section's $ prompt works here too, e.g. cat ~/about.md", tone: 'muted' },
        ],
      };
    case 'about':
      return {
        lines: [
          { text: `${r.person.name} — ${r.person.currentRole}`, tone: 'pink' },
          { text: r.person.intro, tone: 'text' },
          { text: `${r.education.degree} · Anthropic-trained · Azure certified`, tone: 'muted' },
          { text: 'about me', tone: 'cyan', href: '#about' },
        ],
      };
    case 'strengths':
      return {
        lines: [
          ...r.strengths.map((s) => ({ text: `${s.key}/`, tone: 'text' as Tone, indent: true })),
          { text: 'what I bring', tone: 'cyan', href: '#strengths' },
        ],
      };
    case 'platform':
      return {
        lines: [
          { text: r.platform.title, tone: 'cyan' },
          ...r.platform.capabilities.map((c) => ({ text: `${c.key.padEnd(11)} ${c.proof}`, tone: 'text' as Tone })),
          { text: 'details', tone: 'cyan', href: '#platform' },
        ],
      };
    case 'scale':
      return {
        lines: [
          { text: r.harness.title, tone: 'cyan' },
          { text: r.harness.intro, tone: 'text' },
          { text: 'watch a sprint play out', tone: 'cyan', href: '#scale' },
        ],
      };
    case 'ask': {
      const q = args.replace(/^gerardo\s*/i, '').replace(/^["“']|["”']$/g, '').trim();
      const placeholder = /^<.*>$/.test(q);
      return {
        lines: q && !placeholder
          ? [
              { text: 'ai twin · in progress', tone: 'amber' },
              { text: "I'm still building the assistant that answers as me. Try the sample questions, or write to me.", tone: 'text' },
              { text: 'open Ask me', tone: 'cyan', href: '#ask' },
            ]
          : [
              { text: 'usage: ask gerardo "<your question>"', tone: 'muted' },
              { text: 'open Ask me', tone: 'cyan', href: '#ask' },
            ],
      };
    }
    case 'experience':
      return {
        lines: [
          ...r.experience.map((j) => ({
            text: `${pad(j.start.slice(-4), 6)}${pad(j.company === 'Earlier' ? 'Earlier firms' : j.company, 25)}${j.role}`,
            tone: 'text' as Tone,
          })),
          { text: 'full history', tone: 'cyan', href: '#experience' },
        ],
      };
    case 'skills':
      return {
        lines: [
          ...r.skills.map((g) => ({ text: `${pad(g.group + '/', 15)}${g.items.join(' · ')}`, tone: 'text' as Tone })),
          { text: 'certifications', tone: 'cyan', href: '#skills' },
        ],
      };
    case 'resume':
      return {
        lines: [
          { text: `Fetching ${r.person.handle}-resume.pdf ...`, tone: 'muted' },
          { text: '[################################] 100%', tone: 'green' },
          { text: 'download the PDF', tone: 'green', href: r.resumePdf.path },
        ],
      };
    case 'fit':
      return {
        lines: [
          { text: 'fit check · in progress', tone: 'amber' },
          { text: "Paste your job posting in Fit check, or send it to me and I'll tell you myself where I match.", tone: 'text' },
          { text: 'open Fit check', tone: 'cyan', href: '#fit' },
        ],
      };
    case 'contact':
      return {
        lines: [
          { text: `${pad('email', 10)}${r.contact.email}`, tone: 'text' },
          { text: `${pad('linkedin', 10)}${r.contact.linkedin.replace(/^https?:\/\/(www\.)?/, '')}`, tone: 'text' },
          { text: `${pad('github', 10)}${r.contact.github.replace(/^https?:\/\//, '')}`, tone: 'text' },
          { text: `I usually reply within ${r.person.replyTime}.`, tone: 'muted' },
          { text: 'write to me', tone: 'cyan', href: '#contact' },
        ],
      };
    case 'sudo':
      if (/^hire[- ]?me$/i.test(args.trim())) {
        return {
          lines: [
            { text: '[sudo] password for recruiter: ********', tone: 'muted' },
            { text: 'Permission granted. Opening a direct line…', tone: 'green' },
          ],
          scrollTo: '#contact',
        };
      }
      return { lines: [{ text: 'recruiter is not in the sudoers file. This incident will be reported.', tone: 'red' }] };
    case 'clear':
      return { lines: [], clear: true };
    default:
      return { lines: [] };
  }
}

/** Tab completion: the unique command starting with the input, if any. */
export function complete(input: string): string | null {
  const q = input.trim().toLowerCase();
  if (!q) return null;
  const hits = COMMANDS.filter((c) => c.startsWith(q));
  return hits.length === 1 ? hits[0] : null;
}
