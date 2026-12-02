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

export const COMMANDS = ['help', 'whoami', 'platform', 'experience', 'skills', 'resume', 'contact', 'clear'] as const;

/** Pure command interpreter: no DOM, easy to test. */
export function runCommand(raw: string, r: Resume): CommandResult {
  // Accept the legacy CLI style too: `gcamou --experience`.
  const cmd = raw.trim().toLowerCase().replace(/^gcamou\s+-{1,2}/, '');

  switch (cmd) {
    case '':
      return { lines: [] };
    case 'help':
      return {
        lines: [
          { text: 'Available commands:', tone: 'text' },
          { text: `${pad('whoami', 13)}short introduction`, indent: true },
          { text: `${pad('platform', 13)}the agentic delivery platform I built`, indent: true },
          { text: `${pad('experience', 13)}where I have worked`, indent: true },
          { text: `${pad('skills', 13)}stack, practices and certifications`, indent: true },
          { text: `${pad('resume', 13)}download the PDF`, indent: true },
          { text: `${pad('contact', 13)}how to reach me`, indent: true },
          { text: `${pad('clear', 13)}clear the screen`, indent: true },
        ],
      };
    case 'whoami':
    case 'about':
      return {
        lines: [
          { text: `${r.person.name} — ${r.person.currentRole}`, tone: 'pink' },
          { text: r.person.intro, tone: 'text' },
          { text: `${r.education.degree} · Anthropic-trained · Azure certified`, tone: 'muted' },
        ],
      };
    case 'platform':
      return {
        lines: [
          { text: r.platform.stages.map((s) => s.label).join(' → '), tone: 'cyan' },
          ...r.platform.metrics.slice(0, 4).map((m) => ({ text: `${m.value}${m.suffix ?? ''}  ${m.label}`, tone: 'text' as Tone })),
          { text: 'details', tone: 'cyan', href: '#platform' },
        ],
        scrollTo: undefined,
      };
    case 'experience':
      return {
        lines: [
          ...r.experience.map((j) => ({ text: `${pad(j.company, 25)}${j.role}`, tone: 'text' as Tone })),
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
    case 'cv':
      return {
        lines: [
          { text: `Fetching ${r.person.handle}-resume.pdf ...`, tone: 'muted' },
          { text: '[################################] 100%', tone: 'green' },
          { text: 'download the PDF', tone: 'green', href: r.resumePdf.path },
        ],
      };
    case 'contact':
      return {
        lines: [
          { text: `${pad('email', 10)}${r.contact.email}`, tone: 'text' },
          { text: `${pad('linkedin', 10)}${r.contact.linkedin.replace(/^https?:\/\/(www\.)?/, '')}`, tone: 'text' },
          { text: `${pad('github', 10)}${r.contact.github.replace(/^https?:\/\//, '')}`, tone: 'text' },
          { text: `I usually reply within ${r.person.replyTime}.`, tone: 'muted' },
        ],
      };
    case 'sudo hire-me':
    case 'sudo hire me':
      return {
        lines: [
          { text: '[sudo] password for recruiter: ********', tone: 'muted' },
          { text: 'Permission granted. Opening a direct line…', tone: 'green' },
        ],
        scrollTo: '#contact',
      };
    case 'clear':
      return { lines: [], clear: true };
    default:
      return {
        lines: [
          { text: `zsh: command not found: ${raw.trim()}`, tone: 'red' },
          { text: "Try 'help'.", tone: 'muted' },
        ],
      };
  }
}

/** Tab completion: the unique command starting with the input, if any. */
export function complete(input: string): string | null {
  const q = input.trim().toLowerCase();
  if (!q) return null;
  const hits = COMMANDS.filter((c) => c.startsWith(q));
  return hits.length === 1 ? hits[0] : null;
}
