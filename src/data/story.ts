// Arcade-style intro: a sequence of story beats shown before character select.
// Each slide has a tinted mood, a title, body lines, and an optional speaker line.

export interface StorySlide {
  mood: 'villain' | 'hero' | 'neutral';
  title: string;
  lines: string[];
  speaker?: string;
  speech?: string;
}

export const STORY: StorySlide[] = [
  {
    mood: 'neutral',
    title: 'HONG KONG — NOT SO LONG FROM NOW',
    lines: [
      'Badminton was the soul of every neighbourhood.',
      'Every estate had a court. Every court had a champion.',
    ],
  },
  {
    mood: 'villain',
    title: 'THE TAKEOVER',
    lines: [
      'Then came MIKE HO and his syndicate.',
      'They seized the supply, the shops, the courts,',
      'and fixed the price of every shuttlecock in the city.',
    ],
    speaker: 'MIKE HO',
    speech: '"From today, this city\'s game belongs to me."',
  },
  {
    mood: 'villain',
    title: 'THE SYNDICATE',
    lines: [
      'PK CHEUNG floods the market with fakes.',
      'WONG CHUNG breaks anyone who refuses to sell.',
      'ADA LUI and VICTOR SZE hunt down the holdouts.',
    ],
  },
  {
    mood: 'hero',
    title: 'THE RESISTANCE',
    lines: [
      'But one court stayed open.',
      'JACK KWONG and SUN HO refused to bow,',
      'and a new team of fighters rose with them.',
    ],
    speaker: 'JACK KWONG',
    speech: '"This court is still open for business."',
  },
  {
    mood: 'hero',
    title: 'SMASH BACK',
    lines: [
      'To win back the freedom of the game,',
      'they must fight through the syndicate —',
      'all the way to the Boss himself.',
    ],
  },
];
