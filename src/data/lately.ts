// The five stars on the lately page. They are the main stars of Canis Major:
// u and v are true sky positions (0 to 1), size follows real brightness.

export type Rgb = [number, number, number];

export interface Star {
  id: string;
  /** the project, shown beside the star and as the heading */
  name: string;
  /** the real star it sits on */
  star: string;
  /** what the note says; can hold html */
  note: string;
  /** shows Claude's photo in place of the heading */
  photo?: boolean;
  u: number;
  v: number;
  size: number;
  colour: Rgb;
  /** which side the label sits on */
  label: 'lf' | 'rt' | 'dn' | 'dr';
}

export const constellation = 'canis major, the big dog';

export const stars: Star[] = [
  {
    id: 'humanoid',
    name: 'humanoid robot',
    star: 'adhara',
    note: 'working towards building a full humanoid robot, starting with the firmware.',
    u: 0.411, v: 0.976, size: 1.05, colour: [186, 210, 255], label: 'rt',
  },
  {
    id: 'closet',
    name: 'closet robot',
    star: 'wezen',
    note: 'a long-necked robot that clamps to my closet, looks at my outfit and tells me if it’s cute or trash.',
    u: 0.255, v: 0.77, size: 0.95, colour: [255, 236, 200], label: 'lf',
  },
  {
    id: 'compowder',
    name: 'compowder',
    star: 'mirzam',
    note: 'a 3d-printed compact inspired by totally spies. flip it open and the screen plays an animated call. <strong>(90k+ impressions on instagram)</strong>',
    u: 1, v: 0.103, size: 0.9, colour: [190, 212, 255], label: 'dr',
  },
  {
    id: 'omnichord',
    name: 'omnichord',
    star: 'aludra',
    note: 'learning how to play the <a class="run" id="omni" href="https://en.wikipedia.org/wiki/Omnichord" target="_blank" rel="noopener">omnichord</a>.',
    u: 0, v: 1, size: 0.8, colour: [192, 212, 255], label: 'dn',
  },
  {
    id: 'claude',
    name: 'claude',
    star: 'sirius, the dog star',
    note: 'over my gap year, i adopted a pembroke welsh corgi! named <span style="white-space:nowrap">claude<img src="/claude-logo.png" width="128" height="128" alt="Claude logo"></span> (who i love more than anything)',
    photo: true,
    u: 0.631, v: 0, size: 1.7, colour: [226, 238, 255], label: 'lf',
  },
];

/** which stars are joined, by their place in the list above */
export const lines: [number, number][] = [[2, 4], [4, 1], [1, 0], [1, 3]];
