import data from './resume.json';

export interface Stat {
  value: string;
  label: string;
}

export interface Metric {
  value: number;
  suffix?: string;
  label: string;
}

export interface Stage {
  label: string;
  gate: boolean;
}

export interface Job {
  company: string;
  role: string;
  location: string;
  start: string;
  end: string;
  summary: string;
  highlights: string[];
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
    currentRole: string;
    location: string;
    replyTime: string;
    languages: string[];
  };
  contact: { email: string; website: string; linkedin: string; github: string };
  summary: string;
  about: string[];
  stats: Stat[];
  platform: {
    title: string;
    intro: string;
    stages: Stage[];
    metrics: Metric[];
    pillars: { title: string; text: string }[];
    source: string;
  };
  experience: Job[];
  skills: SkillGroup[];
  certifications: { name: string; year: string }[];
  education: { degree: string; school: string; year: string; focus: string };
  resumePdf: { path: string; pages: number; updated: string };
}

/** Single source of truth for the site, the terminal and the PDF. */
export const resume: Resume = data;
