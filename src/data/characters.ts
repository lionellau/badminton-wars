import type { CharacterDef, MoveDef, ProjectileDef, Palette, Stats } from '../types';

// ---- Move/projectile factories with sensible defaults so each character only
// ---- overrides what makes it distinct. Keeps the roster balanced & terse.

function light(o: Partial<MoveDef> = {}): MoveDef {
  return {
    name: 'Jab', damage: 42, startup: 55, active: 80, recovery: 130,
    knockback: 130, knockup: 0, hitstun: 240, reach: 38, range: 64, vsize: 60,
    voffset: -20, meterGain: 7, meterCost: 0, hitstop: 55, ...o,
  };
}

function heavy(o: Partial<MoveDef> = {}): MoveDef {
  return {
    name: 'Smash Strike', damage: 92, startup: 130, active: 110, recovery: 270,
    knockback: 280, knockup: 60, hitstun: 400, reach: 34, range: 82, vsize: 80,
    voffset: -16, meterGain: 13, meterCost: 0, hitstop: 95, ...o,
  };
}

function proj(o: Partial<ProjectileDef> = {}): ProjectileDef {
  return {
    name: 'Energy Birdie', damage: 64, speed: 520, startup: 150, cooldown: 620,
    hitstun: 300, knockback: 200, knockup: 0, radius: 16, lifespan: 2200,
    meterGain: 10, meterCost: 0, ...o,
  };
}

function special(o: Partial<MoveDef> = {}): MoveDef {
  return {
    name: 'Super Smash', damage: 175, startup: 150, active: 170, recovery: 430,
    knockback: 430, knockup: 320, hitstun: 600, reach: 18, range: 130, vsize: 130,
    voffset: -10, meterGain: 0, meterCost: 50, hitstop: 170, ...o,
  };
}

function stats(o: Partial<Stats> = {}): Stats {
  return { maxHp: 1000, walkSpeed: 205, jumpV: 760, weight: 1, ...o };
}

function pal(outfit: number, outfitDark: number, accent: number, hair = 0x231a16, skin = 0xf2c9a0): Palette {
  return { outfit, outfitDark, accent, hair, skin };
}

// =====================================================================
// HEROES — warm colors (orange / gold / red / yellow / warm white)
// =====================================================================

const HEROES: CharacterDef[] = [
  {
    id: 'jack', name: 'Jack Kwong', side: 'hero', title: 'The Smash Captain',
    archetype: 'All-Rounder',
    bio: 'Former HK junior champion who reopened his shuttered court when Mike Ho seized the district. Balanced, dependable, leads the resistance.',
    vfxTheme: 'Golden smash arcs & solar flares',
    quote: '"This court is still open for business."',
    palette: pal(0xff7a1a, 0xc24e00, 0xffd23b),
    stats: stats(),
    light: light({ name: 'Quick Drive' }),
    heavy: heavy({ name: 'Captain Smash' }),
    projectile: proj({ name: 'Golden Shuttle' }),
    special: special({ name: 'Rising Champion Smash', knockup: 460 }),
    superProjectiles: 0,
  },
  {
    id: 'sun', name: 'Sun Ho', side: 'hero', title: 'Lightning Footwork',
    archetype: 'Rushdown',
    bio: 'Street-court speedster who never lost a money match. Hits fast and often, but light — death by a thousand drives.',
    vfxTheme: 'Crimson after-images & spark trails',
    quote: '"Too slow. Way too slow."',
    palette: pal(0xff3b30, 0xb01e16, 0xff8a3b),
    stats: stats({ walkSpeed: 255, jumpV: 800, maxHp: 900, weight: 0.9 }),
    light: light({ name: 'Flash Jab', damage: 34, startup: 45, recovery: 105, meterGain: 8 }),
    heavy: heavy({ name: 'Blitz Combo', damage: 78, startup: 100, recovery: 230 }),
    projectile: proj({ name: 'Drive Shot', damage: 52, speed: 640, cooldown: 480, startup: 120 }),
    special: special({ name: 'Lightning Rally', damage: 150, startup: 110, recovery: 360 }),
    superProjectiles: 0,
  },
  {
    id: 'mei', name: 'Mei Lam', side: 'hero', title: 'Net Trickster',
    archetype: 'Trapper',
    bio: 'Coaching-college prodigy with uncanny net play. Controls space with spinning shots and pulls foes into her range.',
    vfxTheme: 'Yellow spin-vortex & feather bursts',
    quote: '"Come closer. I dare you."',
    palette: pal(0xffd23b, 0xc79400, 0xffef9a, 0x3a2d12),
    stats: stats({ walkSpeed: 215, maxHp: 950 }),
    light: light({ name: 'Net Tap', reach: 46, range: 70 }),
    heavy: heavy({ name: 'Spin Snare', knockback: 180, knockup: 200, hitstun: 480 }),
    projectile: proj({ name: 'Curve Birdie', damage: 60, speed: 470, cooldown: 560 }),
    special: special({ name: 'Feather Tempest', range: 150 }),
    superProjectiles: 3,
  },
  {
    id: 'tat', name: 'Uncle Tat', side: 'hero', title: 'The Veteran Coach',
    archetype: 'Tank / Zoner',
    bio: 'Old-school stringer who has fixed every racket in Sham Shui Po. Slow but immovable, and his iron racket guard punishes the greedy.',
    vfxTheme: 'Amber bulwark & ember sparks',
    quote: '"Patience, kid. I have all day."',
    palette: pal(0xd9882b, 0xa75f12, 0xffc04d, 0x6b6b6b, 0xe7b48a),
    stats: stats({ walkSpeed: 165, jumpV: 690, maxHp: 1180, weight: 1.4 }),
    light: light({ name: 'Racket Bash', damage: 50, startup: 70, knockback: 160 }),
    heavy: heavy({ name: 'Iron Guard Counter', damage: 110, startup: 150, knockback: 320, hitstun: 460 }),
    projectile: proj({ name: 'Heavy Lob', damage: 78, speed: 420, cooldown: 800, radius: 20 }),
    special: special({ name: 'Bulwark Slam', damage: 200, knockback: 470, range: 140 }),
    superProjectiles: 0,
  },
  {
    id: 'coco', name: 'Coco Yip', side: 'hero', title: 'Energy Spark',
    archetype: 'Projectile Zoner',
    bio: 'Bubbly influencer who livestreams the resistance. Buries opponents under an endless storm of glowing shuttlecocks.',
    vfxTheme: 'Warm-white sparkles & rocket birdies',
    quote: '"Smile! You are on my stream!"',
    palette: pal(0xff8fb0, 0xc7567a, 0xfff0c2, 0x4a2a30),
    stats: stats({ walkSpeed: 210, maxHp: 920 }),
    light: light({ name: 'Spark Poke', damage: 36 }),
    heavy: heavy({ name: 'Flash Volley', damage: 80, knockback: 240 }),
    projectile: proj({ name: 'Rocket Birdie', damage: 56, speed: 560, cooldown: 430, startup: 110 }),
    special: special({ name: 'Shuttle Storm', damage: 120, range: 130 }),
    superProjectiles: 4,
  },
];

// =====================================================================
// VILLAINS — cold colors (blue / purple / cyan / dark green / icy white)
// =====================================================================

const VILLAINS: CharacterDef[] = [
  {
    id: 'mike', name: 'Mike Ho', side: 'villain', title: 'The Big Boss',
    archetype: 'Power / Boss',
    bio: 'Ruthless tycoon strangling the entire HK badminton trade — supply, shops, courts, pricing. Crushes resistance with frozen market power.',
    vfxTheme: 'Icy cyan shockwaves & frost shards',
    quote: '"This city\'s game belongs to me."',
    palette: pal(0x3fb6e6, 0x1c6c96, 0xb8f4ff, 0x12303a, 0xd8e8ee),
    stats: stats({ walkSpeed: 185, jumpV: 720, maxHp: 1250, weight: 1.5 }),
    light: light({ name: 'Cold Backhand', damage: 48 }),
    heavy: heavy({ name: 'Monopoly Crush', damage: 105, knockback: 300, hitstun: 440 }),
    projectile: proj({ name: 'Frozen Shuttle', damage: 72, speed: 480, cooldown: 700, radius: 18 }),
    special: special({ name: 'Market Crash', damage: 215, knockback: 480, knockup: 260, range: 150 }),
    superProjectiles: 0,
  },
  {
    id: 'pk', name: 'PK Cheung', side: 'villain', title: 'The Dealer',
    archetype: 'Tricky / Mixup',
    bio: 'Mike\'s smooth-talking fixer who floods the market with counterfeit gear. Unpredictable, slippery, deals in fakes and feints.',
    vfxTheme: 'Violet glitch & counterfeit-bird swarm',
    quote: '"Everything has a price, friend."',
    palette: pal(0x8a4fff, 0x5226a8, 0xc9a3ff, 0x2a1840),
    stats: stats({ walkSpeed: 225, maxHp: 940 }),
    light: light({ name: 'Sly Slap', damage: 40, startup: 50 }),
    heavy: heavy({ name: 'Back-Alley Combo', damage: 84, knockback: 230 }),
    projectile: proj({ name: 'Counterfeit Barrage', damage: 46, speed: 540, cooldown: 400, startup: 110 }),
    special: special({ name: 'Black Market Rush', damage: 160, range: 135 }),
    superProjectiles: 2,
  },
  {
    id: 'wong', name: 'Wong Chung', side: 'villain', title: 'The Enforcer',
    archetype: 'Grappler / Bruiser',
    bio: 'Mike\'s muscle who "persuades" shop owners to sell. A wall of muscle that does devastating damage up close.',
    vfxTheme: 'Dark-green crush waves & toxic mist',
    quote: '"Pay up. Or break."',
    palette: pal(0x2f8f5a, 0x176b3a, 0x86ffb0, 0x12331f),
    stats: stats({ walkSpeed: 170, jumpV: 680, maxHp: 1220, weight: 1.5 }),
    light: light({ name: 'Heavy Hook', damage: 52, startup: 80, knockback: 170 }),
    heavy: heavy({ name: 'Crusher Grip', damage: 120, startup: 140, knockback: 200, knockup: 240, hitstun: 520, reach: 20, range: 70 }),
    projectile: proj({ name: 'Toxic Lob', damage: 70, speed: 400, cooldown: 850, radius: 20 }),
    special: special({ name: 'Enforcer Slam', damage: 205, knockback: 440, range: 130 }),
    superProjectiles: 0,
  },
  {
    id: 'ada', name: 'Ada Lui', side: 'villain', title: 'Frost Assassin',
    archetype: 'Rushdown / Precision',
    bio: 'Mike\'s silent collector. Moves like a blizzard — fast, cold, and gone before you feel the cut.',
    vfxTheme: 'Icy-white slashes & snow-dash trails',
    quote: '"Don\'t blink."',
    palette: pal(0xdff3ff, 0x9bbfd6, 0xeafcff, 0x223040, 0xe9f3f7),
    stats: stats({ walkSpeed: 260, jumpV: 820, maxHp: 880, weight: 0.85 }),
    light: light({ name: 'Frost Cut', damage: 36, startup: 45, recovery: 105 }),
    heavy: heavy({ name: 'Glacier Slice', damage: 80, startup: 100, knockback: 250 }),
    projectile: proj({ name: 'Ice Needle', damage: 50, speed: 660, cooldown: 470 }),
    special: special({ name: 'Blizzard Dash', damage: 155, startup: 110, recovery: 360 }),
    superProjectiles: 0,
  },
  {
    id: 'victor', name: 'Victor Sze', side: 'villain', title: 'Drone Tycoon',
    archetype: 'Tech Zoner',
    bio: 'Mike\'s logistics brain who replaced every delivery boy with drones. Walls you out with a relentless mechanical swarm.',
    vfxTheme: 'Steel-blue holo-grids & drone shuttles',
    quote: '"Resistance is inefficient."',
    palette: pal(0x3a6ad6, 0x1f3c8a, 0x8fd0ff, 0x1a2238, 0xd2dbe6),
    stats: stats({ walkSpeed: 195, maxHp: 980 }),
    light: light({ name: 'Servo Jab', damage: 38 }),
    heavy: heavy({ name: 'Rotor Smash', damage: 86, knockback: 250 }),
    projectile: proj({ name: 'Drone Shuttle', damage: 54, speed: 500, cooldown: 420, startup: 100 }),
    special: special({ name: 'Drone Barrage', damage: 110, range: 120 }),
    superProjectiles: 5,
  },
];

export const CHARACTERS: CharacterDef[] = [...HEROES, ...VILLAINS];

// Build/silhouette variety: the boss + bruisers are larger, rushdown leaner.
const SCALES: Record<string, number> = {
  mike: 3.95, wong: 3.3, tat: 3.2, jack: 2.95, victor: 2.85,
  pk: 2.78, coco: 2.7, mei: 2.66, sun: 2.56, ada: 2.56,
};
// Select-screen frame colours: the boss (Mike) owns the bold red frame; Sun moves to orange.
const FRAME_COLORS: Record<string, number> = { mike: 0xff3030, sun: 0xff9a2b };
for (const c of CHARACTERS) {
  c.scale = SCALES[c.id] ?? 2.7;
  c.signature = c.id === 'jack' || c.id === 'mike';
  c.frameColor = FRAME_COLORS[c.id] ?? c.palette.accent;
}

export function getCharacter(id: string): CharacterDef {
  const c = CHARACTERS.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown character: ${id}`);
  return c;
}
