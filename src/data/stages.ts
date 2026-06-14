import type { StageDef } from '../types';

export const STAGES: StageDef[] = [
  {
    id: 'school',
    name: 'Champion Academy',
    subtitle: 'School Courtyard — where it all began',
    mood: 'hero',
    sky: [0xffd9a0, 0xff9a4d],
    accent: 0xfff0c2,
    floor: 0x8a5a2b,
    floorDark: 0x5e3a18,
  },
  {
    id: 'classroom',
    name: 'Coaching Classroom',
    subtitle: 'Where champions are taught',
    mood: 'neutral',
    sky: [0x2c3550, 0x171c2e],
    accent: 0x9fd0ff,
    floor: 0x6b5333,
    floorDark: 0x42321d,
  },
  {
    id: 'mtr',
    name: 'Central MTR Platform',
    subtitle: 'Last train to freedom',
    mood: 'neutral',
    sky: [0x1d2733, 0x0c1118],
    accent: 0x49e0ff,
    floor: 0x3a4654,
    floorDark: 0x222a33,
  },
  {
    id: 'church',
    name: 'Old Stone Church',
    subtitle: 'Sanctuary of the resistance',
    mood: 'hero',
    sky: [0x4a3d6b, 0x231b3a],
    accent: 0xffe6a0,
    floor: 0x6a5f4a,
    floorDark: 0x453d30,
  },
  {
    id: 'tower',
    name: "Ho Trading Tower",
    subtitle: 'The frozen throne of the Boss',
    mood: 'villain',
    sky: [0x13314a, 0x05101c],
    accent: 0x9bf0ff,
    floor: 0x21404f,
    floorDark: 0x10222c,
    hidden: true,
  },
];

export function getStage(id: string): StageDef {
  const s = STAGES.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown stage: ${id}`);
  return s;
}
