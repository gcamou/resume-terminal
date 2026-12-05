import data from './resume.json';
import dataEs from './resume.es.json';
import type { Lang } from '../i18n';

export interface Stat {
  value: string;
  label: string;
}

export interface Job {
  company: string;
  role: string;
  location: string;
  start: string;
  end: string;
  summary: string;
  highlights: string[];
  /** Site only: the sector the work served (client names are never shown). */
  industry?: string;
  /** Site only: technologies named for this role. */
  stack?: string[];
  /** Site only: official logo; `onBlue` sets it on the brand's blue tile instead of the light plate. */
  logo?: { src: string; alt: string; onBlue?: boolean };
  /** Site only: a later name for the company, shown next to it. */
  note?: string;
  /** Site only: replaces `summary` in the Experience panel. */
  lead?: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface Resume {
  person: {
    name: string;
    handle: string;
    title: string;
    headline: string;
    tagline: string;
    intro: string;
    /** Short career themes shown under the hero intro. */
    focus: string[];
    currentRole: string;
    location: string;
    replyTime: string;
    languages: string[];
  };
  contact: { email: string; website: string; linkedin: string; github: string };
  summary: string;
  about: string[];
  /** Detailed strengths shown in the "What I bring" section; `key` is the card label. */
  strengths: { key: string; paragraphs: string[] }[];
  stats: Stat[];
  platform: {
    title: string;
    intro: string;
    /** What hiring teams look for in an AI architect, each with one piece of proof. */
    capabilities: { key: string; text: string; proof: string }[];
  };
  /** Generic, anonymized model of agentic delivery shown in the "Scale your delivery" section. */
  harness: {
    eyebrow: string;
    title: string;
    intro: string;
    scenarios: {
      before: { label: string; detail: string; tasksPerSprint: number };
      after: { label: string; detail: string; defaultSessions: number; maxSessions: number; healthy: number[] };
    };
    stages: { key: string; gate: boolean; text: string }[];
    /** Output per engineer vs. one developer without AI, for 1..maxSessions sessions. */
    curve: number[];
    risks: { key: string; text: string }[];
    note: string;
  };
  experience: Job[];
  skills: SkillGroup[];
  certifications: { name: string; year: string }[];
  education: { degree: string; school: string; year: string; focus: string };
  resumePdf: { path: string; pages: number; updated: string };
}

/** Single source of truth for the site, the terminal and the PDF (English). */
export const resume: Resume = data;

/** The same content in Latin American Spanish, for /es. Same shape, translated copy. */
export const resumeEs: Resume = dataEs;

export const getResume = (lang: Lang): Resume => (lang === 'es' ? resumeEs : resume);
