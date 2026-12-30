import type { System } from '../sim/physics';
import type { GhostMode } from '../sim/predict';

interface LevelData extends System {
  /** Clave del progreso guardado: si un nivel cambia de verdad, cambia también su id. */
  id: string;
  name: string;
  hint: string;
}

export interface World {
  name: string;
  /** Segundos de vuelo que enseña la línea. */
  line: number;
  ghosts: GhostMode;
  levels: LevelData[];
}

export interface Level extends LevelData {
  world: string;
  line: number;
  ghosts: GhostMode;
  /** Segundo en el que arranca el sistema. */
  from?: number;
}

const RED = '#ff4b3e', SAND = '#e3b778', TEAL = '#5fb8ad', ROSE = '#e58fa0', BONE = '#d9d3c0', BLUE = '#6f9fd8';

// Salvo «Threshold», que enseña a apuntar, ningún nivel debe poder ganarse con un tiro recto:
// lo comprueba test/check-level.ts. Candidatos nuevos: scripts/search.ts.
export const WORLDS: World[] = [
  {
    name: 'First Light', line: 20, ghosts: 'all',
    levels: [
      {
        id: 'threshold', name: 'Threshold', hint: 'Drag to aim. Time freezes while you touch.',
        start: { x: -390, y: 0 },
        bodies: [
          { kind: 'sun', r: 24, a: 0, phase: 0 },
          { kind: 'target', name: 'Rubra', r: 18, a: 190, phase: 120, color: RED },
        ],
      },
      {
        id: 'bend', name: 'Bend', hint: 'Rocks block the straight way. Go around and let the sun bend you.',
        start: { x: 276, y: 276 },
        belts: [{ a: 217, mid: 45, span: 70 }],
        bodies: [
          { kind: 'sun', r: 34, a: 0, phase: 0 },
          { kind: 'target', name: 'Ember', r: 17, a: 164, phase: 104, dir: -1, color: RED },
        ],
      },
      {
        id: 'shoreline', name: 'Shoreline', hint: 'The slower you go, the more gravity turns you.',
        start: { x: -276, y: 276 },
        belts: [{ a: 181, mid: 135, span: 70 }],
        bodies: [
          { kind: 'sun', r: 30, a: 0, phase: 0 },
          { kind: 'target', name: 'Garnet', r: 17, a: 126, phase: 201, color: RED },
        ],
      },
      {
        id: 'stirrup', name: 'Stirrup', hint: 'A halo shows where a planet really pulls.',
        start: { x: 195, y: 338 },
        belts: [{ a: 177, mid: 60, span: 90 }],
        bodies: [
          { kind: 'sun', r: 34, a: 0, phase: 0 },
          { kind: 'target', name: 'Crimson', r: 16, a: 132, phase: 30, color: RED },
          { kind: 'planet', name: 'Oda', r: 22, a: 248, phase: 73, color: TEAL },
        ],
      },
      {
        id: 'crosswind', name: 'Crosswind', hint: 'Pass close for a sharp turn, far for a gentle one.',
        start: { x: 338, y: 195 },
        belts: [{ a: 183, mid: 30, span: 80 }],
        bodies: [
          { kind: 'sun', r: 32, a: 0, phase: 0 },
          { kind: 'target', name: 'Scarlet', r: 17, a: 128, phase: 15, dir: -1, color: RED },
          { kind: 'planet', name: 'Lido', r: 17, a: 231, phase: 233, color: SAND },
        ],
      },
    ],
  },
  {
    name: 'Dance', line: 8, ghosts: 'all',
    levels: [
      {
        id: 'waltz', name: 'Waltz', hint: 'Everything moves. Choose when to touch.',
        start: { x: 0, y: -390 },
        belts: [{ a: 177, mid: 270, span: 80 }],
        bodies: [
          { kind: 'sun', r: 30, a: 0, phase: 0 },
          { kind: 'target', name: 'Carmine', r: 17, a: 120, phase: 157, color: RED },
          { kind: 'planet', name: 'Magno', r: 16, a: 231, phase: 263, color: BLUE },
        ],
      },
      {
        id: 'jig', name: 'Jig', hint: 'Aim for where it will be, not where it is.',
        start: { x: 0, y: 390 },
        belts: [{ a: 158, mid: 90, span: 90 }],
        bodies: [
          { kind: 'sun', r: 35, a: 0, phase: 0 },
          { kind: 'target', name: 'Vermilion', r: 17, a: 104, phase: 317, dir: -1, color: RED },
        ],
      },
      {
        id: 'polka', name: 'Polka', hint: 'The faded planets show where they will be when you get there.',
        start: { x: -101, y: 377 },
        belts: [{ a: 166, mid: 105, span: 80 }],
        bodies: [
          { kind: 'sun', r: 35, a: 0, phase: 0 },
          { kind: 'target', name: 'Rust', r: 18, a: 110, phase: 152, color: RED },
          { kind: 'planet', name: 'Tole', r: 20, a: 285, phase: 111, dir: -1, color: ROSE },
        ],
      },
      {
        id: 'mazurka', name: 'Mazurka', hint: 'A quick target, close to the sun.',
        start: { x: -195, y: 338 },
        belts: [{ a: 143, mid: 110, span: 100 }],
        bodies: [
          { kind: 'sun', r: 29, a: 0, phase: 0 },
          { kind: 'target', name: 'Poppy', r: 16, a: 96, phase: 7, dir: -1, color: RED },
        ],
      },
      {
        id: 'tarantella', name: 'Tarantella', hint: 'Try both ends of the belt.',
        start: { x: -390, y: 0 },
        belts: [{ a: 183, mid: 180, span: 80 }],
        bodies: [
          { kind: 'sun', r: 35, a: 0, phase: 0 },
          { kind: 'target', name: 'Cherry', r: 15, a: 124, phase: 136, color: RED },
          { kind: 'planet', name: 'Iva', r: 17, a: 277, phase: 290, dir: -1, color: TEAL },
        ],
      },
    ],
  },
  {
    name: 'Archipelago', line: 8, ghosts: 'all',
    levels: [
      {
        id: 'shoals', name: 'Shoals', hint: 'Slow planets, many turns. Thread your way through.',
        start: { x: -276, y: -276 }, pace: 0.35,
        belts: [{ a: 138, mid: 225, span: 100 }],
        bodies: [
          { kind: 'sun', r: 18, a: 0, phase: 0 },
          { kind: 'target', name: 'Coral', r: 19, a: 100, phase: 0.6, dir: -1, color: RED },
          { kind: 'planet', name: 'Brazo', r: 22, a: 188, phase: 190.4, dir: -1, color: SAND },
          { kind: 'planet', name: 'Sorel', r: 23, a: 188, phase: 312.4, dir: -1, color: BLUE },
          { kind: 'planet', name: 'Ulmo', r: 24, a: 188, phase: 91.4, dir: -1, color: ROSE },
          { kind: 'planet', name: 'Neva', r: 31, a: 276, phase: 130.0, dir: -1, color: TEAL },
          { kind: 'planet', name: 'Orsa', r: 30, a: 276, phase: 238.0, dir: -1, color: SAND },
          { kind: 'planet', name: 'Duna', r: 23, a: 276, phase: 12.0, dir: -1, color: BLUE },
        ],
      },
      {
        id: 'atoll', name: 'Atoll', hint: 'Each planet you pass changes your heading.',
        start: { x: -377, y: 101 }, pace: 0.35,
        belts: [{ a: 142, mid: 165, span: 110 }],
        bodies: [
          { kind: 'sun', r: 16, a: 0, phase: 0 },
          { kind: 'target', name: 'Brick', r: 19, a: 104, phase: 194.0, color: RED },
          { kind: 'planet', name: 'Selva', r: 28, a: 198, phase: 287.7, color: ROSE },
          { kind: 'planet', name: 'Talo', r: 29, a: 198, phase: 103.7, color: TEAL },
          { kind: 'planet', name: 'Marea', r: 31, a: 296, phase: 299.2, dir: -1, color: SAND },
          { kind: 'planet', name: 'Lyra', r: 27, a: 296, phase: 68.2, dir: -1, color: BLUE },
          { kind: 'planet', name: 'Bruma', r: 27, a: 296, phase: 174.2, dir: -1, color: ROSE },
        ],
      },
      {
        id: 'lagoon', name: 'Lagoon', hint: 'Let one planet hand you to the next.',
        start: { x: 276, y: 276 }, pace: 0.35,
        belts: [{ a: 141, mid: 45, span: 100 }],
        bodies: [
          { kind: 'sun', r: 19, a: 0, phase: 0 },
          { kind: 'target', name: 'Rosewood', r: 17, a: 103, phase: 279.4, color: RED },
          { kind: 'planet', name: 'Linx', r: 24, a: 197, phase: 40.9, dir: -1, color: TEAL },
          { kind: 'planet', name: 'Norte', r: 27, a: 197, phase: 224.9, dir: -1, color: SAND },
          { kind: 'planet', name: 'Agata', r: 28, a: 286, phase: 129.8, color: BLUE },
          { kind: 'planet', name: 'Vela', r: 25, a: 286, phase: 208.8, color: ROSE },
          { kind: 'planet', name: 'Tarso', r: 26, a: 286, phase: 302.8, color: TEAL },
          { kind: 'planet', name: 'Eco', r: 30, a: 286, phase: 29.8, color: SAND },
        ],
      },
      {
        id: 'reef', name: 'Reef', hint: 'One degree changes everything here. Adjust in small steps.',
        start: { x: 338, y: -195 }, pace: 0.35,
        belts: [{ a: 125, mid: 330, span: 120 }],
        bodies: [
          { kind: 'sun', r: 18, a: 0, phase: 0 },
          { kind: 'target', name: 'Cardinal', r: 18, a: 87, phase: 8.0, color: RED },
          { kind: 'planet', name: 'Juno', r: 29, a: 173, phase: 99.9, dir: -1, color: BLUE },
          { kind: 'planet', name: 'Pax', r: 24, a: 173, phase: 293.9, dir: -1, color: ROSE },
          { kind: 'planet', name: 'Rhea', r: 24, a: 264, phase: 344.5, color: TEAL },
          { kind: 'planet', name: 'Tycho', r: 29, a: 264, phase: 67.5, color: SAND },
          { kind: 'planet', name: 'Mira', r: 29, a: 264, phase: 161.5, color: BLUE },
          { kind: 'planet', name: 'Nox', r: 31, a: 264, phase: 269.5, color: ROSE },
        ],
      },
      {
        id: 'labyrinth', name: 'Labyrinth', hint: 'Time runs slowly. Look for a gap before you touch.',
        start: { x: -276, y: 276 }, pace: 0.35,
        belts: [{ a: 126, mid: 135, span: 120 }],
        bodies: [
          { kind: 'sun', r: 18, a: 0, phase: 0 },
          { kind: 'target', name: 'Maroon', r: 20, a: 88, phase: 75.7, dir: -1, color: RED },
          { kind: 'planet', name: 'Orla', r: 24, a: 177, phase: 82.6, dir: -1, color: TEAL },
          { kind: 'planet', name: 'Faro', r: 28, a: 177, phase: 255.6, dir: -1, color: SAND },
          { kind: 'planet', name: 'Kesh', r: 31, a: 268, phase: 254.4, color: BLUE },
          { kind: 'planet', name: 'Lumen', r: 24, a: 268, phase: 355.4, color: ROSE },
          { kind: 'planet', name: 'Zora', r: 27, a: 268, phase: 83.4, color: TEAL },
          { kind: 'planet', name: 'Hale', r: 29, a: 268, phase: 167.4, color: SAND },
        ],
      },
    ],
  },
  {
    name: 'Wormholes', line: 6, ghosts: 'all',
    levels: [
      {
        id: 'burrow', name: 'Burrow', hint: 'Fly into one mouth and you leave through the other.',
        start: { x: -377, y: -101 }, pace: 0.45,
        belts: [{ a: 211, mid: 195, span: 270 }],
        bodies: [
          { kind: 'sun', r: 20, a: 0, phase: 0 },
          { kind: 'target', name: 'Blaze', r: 20, a: 89, phase: 111, dir: -1, color: RED },
          { kind: 'hole', r: 24, a: 276, phase: 315, dir: -1, link: 3 },
          { kind: 'hole', r: 24, a: 166, phase: 289, dir: -1, link: 2 },
        ],
      },
      {
        id: 'rabbit-hole', name: 'Rabbit Hole', hint: 'You keep your speed and heading through the tunnel.',
        start: { x: -101, y: -377 }, pace: 0.45,
        belts: [{ a: 203, mid: 255, span: 290 }],
        bodies: [
          { kind: 'sun', r: 18, a: 0, phase: 0 },
          { kind: 'target', name: 'Cinder', r: 16, a: 81, phase: 323, dir: -1, color: RED },
          { kind: 'hole', r: 26, a: 286, phase: 338, dir: -1, link: 3 },
          { kind: 'hole', r: 26, a: 158, phase: 265, dir: -1, link: 2 },
        ],
      },
      {
        id: 'vault', name: 'Vault', hint: 'The rocks close all the way around. The tunnel is the only way in.',
        start: { x: 338, y: -195 }, pace: 0.45,
        belts: [{ a: 207, mid: 330, span: 360 }],
        bodies: [
          { kind: 'sun', r: 16, a: 0, phase: 0 },
          { kind: 'target', name: 'Magma', r: 17, a: 90, phase: 308, color: RED },
          { kind: 'hole', r: 27, a: 284, phase: 75, dir: -1, link: 3 },
          { kind: 'hole', r: 27, a: 162, phase: 42, dir: -1, link: 2 },
          { kind: 'planet', name: 'Ivo', r: 20, a: 284, phase: 253, dir: -1, color: BLUE },
        ],
      },
      {
        id: 'undertow', name: 'Undertow', hint: 'The mouths pull too. Let them catch you.',
        start: { x: 276, y: 276 }, pace: 0.45,
        belts: [{ a: 198, mid: 45, span: 280 }],
        bodies: [
          { kind: 'sun', r: 19, a: 0, phase: 0 },
          { kind: 'target', name: 'Sanguine', r: 17, a: 100, phase: 162, color: RED },
          { kind: 'hole', r: 27, a: 264, phase: 321, link: 3 },
          { kind: 'hole', r: 27, a: 153, phase: 7, link: 2 },
          { kind: 'planet', name: 'Arden', r: 17, a: 264, phase: 183, color: ROSE },
        ],
      },
      {
        id: 'keyhole', name: 'Keyhole', hint: 'Where you enter decides where you come out.',
        start: { x: 338, y: 195 }, pace: 0.45,
        belts: [{ a: 208, mid: 30, span: 360 }],
        bodies: [
          { kind: 'sun', r: 17, a: 0, phase: 0 },
          { kind: 'target', name: 'Paprika', r: 19, a: 89, phase: 30, dir: -1, color: RED },
          { kind: 'hole', r: 22, a: 277, phase: 270, link: 3 },
          { kind: 'hole', r: 22, a: 163, phase: 335, link: 2 },
          { kind: 'planet', name: 'Solen', r: 19, a: 277, phase: 55, color: TEAL },
        ],
      },
    ],
  },
  {
    name: 'Giants', line: 4, ghosts: 'target',
    levels: [
      {
        id: 'colossus', name: 'Colossus', hint: 'A giant bends the road. Use it or avoid it.',
        start: { x: 0, y: -390 },
        belts: [{ a: 169, mid: 270, span: 80 }],
        bodies: [
          { kind: 'sun', r: 32, a: 0, phase: 0 },
          { kind: 'target', name: 'Claret', r: 15, a: 116, phase: 265, dir: -1, color: RED },
          { kind: 'planet', name: 'Brio', r: 33, a: 235, phase: 150, color: SAND, ring: true },
        ],
      },
      {
        id: 'titan', name: 'Titan', hint: 'You only see where the target will be. The giant moves too.',
        start: { x: -390, y: 0 },
        belts: [{ a: 174, mid: 180, span: 90 }],
        bodies: [
          { kind: 'sun', r: 35, a: 0, phase: 0 },
          { kind: 'target', name: 'Cayenne', r: 18, a: 126, phase: 132, color: RED },
          { kind: 'planet', name: 'Cato', r: 30, a: 271, phase: 145, dir: -1, color: BLUE, ring: true },
        ],
      },
      {
        id: 'eclipse', name: 'Eclipse', hint: 'Compare each shot with the trail of the last one.',
        start: { x: 276, y: 276 },
        belts: [{ a: 201, mid: 45, span: 70 }],
        bodies: [
          { kind: 'sun', r: 33, a: 0, phase: 0 },
          { kind: 'target', name: 'Madder', r: 15, a: 147, phase: 177, color: RED },
          { kind: 'planet', name: 'Dione', r: 33, a: 280, phase: 191, color: ROSE, ring: true },
        ],
      },
      {
        id: 'atlas', name: 'Atlas', hint: 'Give the giant room, or let it swing you.',
        start: { x: 195, y: -338 },
        belts: [{ a: 223, mid: 300, span: 70 }],
        bodies: [
          { kind: 'sun', r: 33, a: 0, phase: 0 },
          { kind: 'target', name: 'Russet', r: 17, a: 177, phase: 355, dir: -1, color: RED },
          { kind: 'planet', name: 'Elba', r: 34, a: 288, phase: 257, dir: -1, color: TEAL, ring: true },
        ],
      },
      {
        id: 'leviathan', name: 'Leviathan', hint: 'The giant patrols the very path you want.',
        start: { x: -377, y: 101 },
        belts: [{ a: 183, mid: 165, span: 80 }],
        bodies: [
          { kind: 'sun', r: 29, a: 0, phase: 0 },
          { kind: 'target', name: 'Titian', r: 15, a: 123, phase: 239, dir: -1, color: RED },
          { kind: 'planet', name: 'Fenn', r: 31, a: 251, phase: 36, dir: -1, color: SAND, ring: true },
        ],
      },
    ],
  },
  {
    name: 'Slingshot', line: 2.5, ghosts: 'none',
    levels: [
      {
        id: 'sling', name: 'Sling', hint: 'A shield only breaks at high speed. The closer to the sun, the faster you fly.',
        start: { x: 0, y: 390 }, shield: 170,
        belts: [{ a: 190, mid: 90, span: 70 }],
        bodies: [
          { kind: 'sun', r: 31, a: 0, phase: 0 },
          { kind: 'target', name: 'Burgundy', r: 15, a: 135, phase: 52, dir: -1, color: RED },
          { kind: 'planet', name: 'Gale', r: 28, a: 271, phase: 213, color: BLUE, ring: true },
        ],
      },
      {
        id: 'whiplash', name: 'Whiplash', hint: 'Watch the speed bar: the mark is what the shield takes.',
        start: { x: 0, y: -390 }, shield: 200,
        belts: [{ a: 162, mid: 270, span: 80 }],
        bodies: [
          { kind: 'sun', r: 34, a: 0, phase: 0 },
          { kind: 'target', name: 'Merlot', r: 15, a: 113, phase: 63, color: RED },
          { kind: 'planet', name: 'Hesper', r: 29, a: 246, phase: 259, color: ROSE, ring: true },
        ],
      },
      {
        id: 'anvil', name: 'Anvil', hint: 'A moving planet can throw you forward.',
        start: { x: 0, y: -390 }, shield: 170,
        belts: [{ a: 163, mid: 270, span: 80 }],
        bodies: [
          { kind: 'sun', r: 27, a: 0, phase: 0 },
          { kind: 'target', name: 'Cinnabar', r: 16, a: 113, phase: 30, dir: -1, color: RED },
          { kind: 'planet', name: 'Isla', r: 27, a: 263, phase: 229, color: TEAL, ring: true },
        ],
      },
      {
        id: 'battering-ram', name: 'Battering Ram', hint: 'No good shot? Let time run.',
        start: { x: 0, y: 390 }, shield: 190,
        belts: [{ a: 183, mid: 90, span: 70 }],
        bodies: [
          { kind: 'sun', r: 32, a: 0, phase: 0 },
          { kind: 'target', name: 'Sumac', r: 18, a: 125, phase: 322, dir: -1, color: RED },
          { kind: 'planet', name: 'Jarn', r: 32, a: 263, phase: 46, color: SAND, ring: true },
        ],
      },
      {
        id: 'thunderclap', name: 'Thunderclap', hint: 'The hardest shield. Find the moment.',
        start: { x: 276, y: 276 }, shield: 190,
        belts: [{ a: 184, mid: 45, span: 70 }],
        bodies: [
          { kind: 'sun', r: 32, a: 0, phase: 0 },
          { kind: 'target', name: 'Hibiscus', r: 17, a: 136, phase: 256, dir: -1, color: RED },
          { kind: 'planet', name: 'Koda', r: 33, a: 263, phase: 151, color: BLUE, ring: true },
        ],
      },
    ],
  },
  {
    name: 'Binary', line: 1, ghosts: 'none',
    levels: [
      {
        id: 'twins', name: 'Twins', hint: 'Two suns in orbit. From afar they pull as one.',
        start: { x: 0, y: 390 },
        belts: [{ a: 213, mid: 90, span: 70 }],
        bodies: [
          { kind: 'sun', r: 22, a: 56, phase: 0 },
          { kind: 'sun', r: 22, a: 56, phase: 180 },
          { kind: 'target', name: 'Redwood', r: 16, a: 158, phase: 119, color: RED },
          { kind: 'planet', name: 'Loma', r: 22, a: 281, phase: 116, color: ROSE },
        ],
      },
      {
        id: 'duet', name: 'Duet', hint: 'A moon guards the target.',
        start: { x: -377, y: -101 },
        belts: [{ a: 199, mid: 195, span: 70 }],
        bodies: [
          { kind: 'sun', r: 22, a: 56, phase: 0 },
          { kind: 'sun', r: 22, a: 56, phase: 180 },
          { kind: 'target', name: 'Ochre', r: 17, a: 152, phase: 4, color: RED },
          { kind: 'rock', name: 'the moon', r: 7, a: 40, phase: 228, parent: 2, color: BONE },
        ],
      },
      {
        id: 'mirror', name: 'Mirror', hint: 'The line only shows the start. The rest is instinct.',
        start: { x: 338, y: 195 },
        belts: [{ a: 207, mid: 30, span: 70 }],
        bodies: [
          { kind: 'sun', r: 22, a: 56, phase: 0 },
          { kind: 'sun', r: 22, a: 56, phase: 180 },
          { kind: 'target', name: 'Sienna', r: 15, a: 159, phase: 81, dir: -1, color: RED },
          { kind: 'planet', name: 'Moro', r: 22, a: 267, phase: 67, dir: -1, color: TEAL },
        ],
      },
      {
        id: 'braid', name: 'Braid', hint: 'A moon, a planet and two suns. Be patient.',
        start: { x: 101, y: -377 },
        belts: [{ a: 199, mid: 285, span: 80 }],
        bodies: [
          { kind: 'sun', r: 22, a: 56, phase: 0 },
          { kind: 'sun', r: 22, a: 56, phase: 180 },
          { kind: 'target', name: 'Rubellite', r: 16, a: 147, phase: 341, color: RED },
          { kind: 'rock', name: 'the moon', r: 7, a: 40, phase: 88, parent: 2, color: BONE },
          { kind: 'planet', name: 'Nerin', r: 20, a: 279, phase: 210, color: SAND },
        ],
      },
      {
        id: 'knot', name: 'Knot', hint: 'Correct a little at a time.',
        start: { x: -338, y: 195 },
        belts: [{ a: 212, mid: 150, span: 80 }],
        bodies: [
          { kind: 'sun', r: 22, a: 56, phase: 0 },
          { kind: 'sun', r: 22, a: 56, phase: 180 },
          { kind: 'target', name: 'Flare', r: 17, a: 159, phase: 348, color: RED },
          { kind: 'rock', name: 'the moon', r: 7, a: 40, phase: 20, parent: 2, color: BONE },
        ],
      },
    ],
  },
  {
    name: 'Blind', line: 0, ghosts: 'none',
    levels: [
      {
        id: 'dusk', name: 'Dusk', hint: 'Only the arrow, and what you have learned.',
        start: { x: 276, y: -276 },
        belts: [{ a: 186, mid: 315, span: 80 }],
        bodies: [
          { kind: 'sun', r: 34, a: 0, phase: 0 },
          { kind: 'target', name: 'Copper', r: 16, a: 128, phase: 332, color: RED },
        ],
      },
      {
        id: 'abyss', name: 'Abyss', hint: 'Your last trail is the only line you have.',
        start: { x: -390, y: 0 },
        belts: [{ a: 188, mid: 180, span: 80 }],
        bodies: [
          { kind: 'sun', r: 28, a: 0, phase: 0 },
          { kind: 'target', name: 'Tamale', r: 17, a: 141, phase: 202, dir: -1, color: RED },
          { kind: 'planet', name: 'Opal', r: 30, a: 264, phase: 274, color: BLUE, ring: true },
        ],
      },
      {
        id: 'lookout', name: 'Lookout', hint: 'Remember: slow bends more.',
        start: { x: -377, y: 101 },
        belts: [{ a: 156, mid: 165, span: 80 }],
        bodies: [
          { kind: 'sun', r: 33, a: 0, phase: 0 },
          { kind: 'target', name: 'Brasa', r: 16, a: 103, phase: 39, color: RED },
          { kind: 'planet', name: 'Pico', r: 22, a: 265, phase: 205, color: ROSE },
        ],
      },
      {
        id: 'night-watch', name: 'Night Watch', hint: 'Two suns, a moon and no line.',
        start: { x: 101, y: 377 },
        belts: [{ a: 220, mid: 75, span: 70 }],
        bodies: [
          { kind: 'sun', r: 22, a: 56, phase: 0 },
          { kind: 'sun', r: 22, a: 56, phase: 180 },
          { kind: 'target', name: 'Sangria', r: 17, a: 172, phase: 68, dir: -1, color: RED },
          { kind: 'rock', name: 'the moon', r: 7, a: 40, phase: 21, parent: 2, color: BONE },
          { kind: 'planet', name: 'Quill', r: 18, a: 287, phase: 45, dir: -1, color: TEAL },
        ],
      },
      {
        id: 'perihelion', name: 'Perihelium', hint: 'The last one. Everything you know, in the dark.',
        start: { x: 195, y: -338 }, pace: 0.45,
        belts: [{ a: 216, mid: 300, span: 260 }],
        bodies: [
          { kind: 'sun', r: 19, a: 0, phase: 0 },
          { kind: 'target', name: 'Ruby', r: 20, a: 92, phase: 303, color: RED },
          { kind: 'hole', r: 23, a: 300, phase: 22, dir: -1, link: 3 },
          { kind: 'hole', r: 23, a: 171, phase: 300, dir: -1, link: 2 },
        ],
      },
    ],
  },
];

export const LEVELS: Level[] = WORLDS.flatMap((w) => w.levels.map((l) => ({ ...l, world: w.name, line: w.line, ghosts: w.ghosts })));
