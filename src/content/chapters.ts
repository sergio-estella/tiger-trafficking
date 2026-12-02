/**
 * Story skeleton, in storyboard order ("Tiger trafficking — Storyboard 2").
 *
 * Openers follow the frame-92 pattern (title, text, chapter number bottom-left);
 * `enter` / `exit` say where each element comes from and goes to, as drawn in the
 * storyboard frames. Charts are placeholders until each one is built.
 */

export type From = 'right' | 'left' | 'below' | 'above' | 'none';

export interface Opener {
  kind: 'opener';
  id: string;            // menu anchor (#ch01…)
  number: string;        // "01."
  frames: string;
  theme: 'pale' | 'red';
  title: string;
  subtitle?: string;     // e.g. "Wild tigers a century ago" (chapter 01)
  body: string;          // HTML: <strong> for bold runs
  body2?: string;        // second paragraph that scrolls in (chapter 01)
  enter: { title: From; body: From };
  exit: { title: From; body: From };
  /** Starts on black and turns pale (chapter 05, frames 79–81) */
  fromBlack?: boolean;
}

export interface Placeholder {
  kind: 'placeholder';
  id?: string;
  number: string;
  frames: string;
  title: string;
  note: string;
}

/** A built chart scene (see src/scenes/) */
export interface Built { kind: 'faces' | 'clock' | 'years' | 'parts' | 'radar' | 'jailed' | 'seizures'; frames: string }

export type Section = Opener | Placeholder | Built;

export const story: Section[] = [
  // 01 (frames 9–15) is part of the intro scene in src/story.ts: the zoom flows straight into it
  {
    kind: 'opener', id: 'ch02', number: '02.', frames: '16–21', theme: 'pale',
    title: 'Sold in pieces',
    body: 'Some tigers are found <strong>alive</strong>.<br />Others are found <strong>dead</strong>.<br />In many seizures,<br />what authorities find is <strong>a skin, bones, claws or teeth</strong>.',
    enter: { title: 'right', body: 'below' }, exit: { title: 'left', body: 'above' },
  },
  { kind: 'faces', frames: '22–28' },
  {
    kind: 'opener', id: 'ch03', number: '03.', frames: '29–34', theme: 'pale',
    title: 'How many tigers?',
    body: 'In 2016, authorities recorded <strong>135 seizures involving 320 tigers</strong>. A year later, they recorded <strong>120 seizures involving 126 tigers</strong>.',
    enter: { title: 'left', body: 'right' }, exit: { title: 'right', body: 'left' },
  },
  { kind: 'clock', frames: '35–41' },
  { kind: 'years', frames: '42–49' },
  {
    kind: 'opener', id: 'ch04', number: '04.', frames: '50–56', theme: 'pale',
    title: 'What is trafficked',
    body: '<strong>Skins and bones</strong> tell one part of the story. <strong>Claws and teeth</strong> tell another. The mix of parts found in seizures <strong>changes from year to year</strong>.',
    enter: { title: 'right', body: 'below' }, exit: { title: 'left', body: 'above' },
  },
  { kind: 'parts', frames: '57–62' },
  { kind: 'radar', frames: '63–67' },
  {
    kind: 'opener', id: 'ch05', number: '05.', frames: '80–83', theme: 'pale',
    title: 'People jailed',
    body: 'How many people were <strong>jailed for tiger trafficking</strong>, and where? The available records show how those numbers vary <strong>by year and country</strong>.',
    enter: { title: 'right', body: 'below' }, exit: { title: 'right', body: 'above' }, // 80: the title comes in from the right
  },
  { kind: 'jailed', frames: '74–79, 68–73' }, // PEOPLE JAILED over the man, then trophy vs amulet and people jailed
  {
    kind: 'opener', id: 'ch06', number: '06.', frames: '84–85', theme: 'pale',
    title: 'Seizures recorded',
    body: 'Between January 2020 and June 2025, authorities recorded seizures both <strong>within and beyond tiger-range countries</strong>.',
    enter: { title: 'right', body: 'below' }, exit: { title: 'above', body: 'above' },
  },
  { kind: 'seizures', frames: '86–91' }, // hexagons + threads; ends in blood, into chapter 07
];
