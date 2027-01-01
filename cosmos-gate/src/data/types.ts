export type Kind = 'planet' | 'mission' | 'agency' | 'satellite' | 'event' | 'term' | 'person';

export interface Stat {
  label: string;
  value: string;
}

export interface Milestone {
  when: string;
  text: string;
}

export interface Source {
  label: string;
  url: string;
}
