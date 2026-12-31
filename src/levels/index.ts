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
      {
        id: 'harbor', name: 'Harbor', hint: 'Wait for the target to come out from behind the rocks.',
        start: { x: -276, y: 276 },
        belts: [{ a: 186, mid: 135, span: 80 }],
        bodies: [
          { kind: 'sun', r: 27, a: 0, phase: 0 },
          { kind: 'target', name: 'Pyre', r: 18, a: 127, phase: 313, dir: -1, color: RED },
        ],
      },
      {
        id: 'horseshoe', name: 'Horseshoe', hint: 'Throw it softly and let the sun reel you in.',
        start: { x: -338, y: 195 },
        belts: [{ a: 198, mid: 150, span: 70 }],
        bodies: [
          { kind: 'sun', r: 34, a: 0, phase: 0 },
          { kind: 'target', name: 'Vesta', r: 16, a: 147, phase: 310, color: RED },
        ],
      },
      {
        id: 'breeze', name: 'Breeze', hint: 'The sun does the steering. You choose how much.',
        start: { x: 0, y: -390 },
        belts: [{ a: 205, mid: 270, span: 70 }],
        bodies: [
          { kind: 'sun', r: 28, a: 0, phase: 0 },
          { kind: 'target', name: 'Rosso', r: 17, a: 148, phase: 280, dir: -1, color: RED },
        ],
      },
      {
        id: 'compass', name: 'Compass', hint: 'Try both sides. One of them is easier.',
        start: { x: 0, y: -390 },
        belts: [{ a: 161, mid: 270, span: 100 }],
        bodies: [
          { kind: 'sun', r: 34, a: 0, phase: 0 },
          { kind: 'target', name: 'Kiln', r: 17, a: 111, phase: 42, color: RED },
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
      {
        id: 'foxtrot', name: 'Foxtrot', hint: 'Lead your partner: aim ahead of it.',
        start: { x: 0, y: -390 },
        belts: [{ a: 162, mid: 270, span: 90 }],
        bodies: [
          { kind: 'sun', r: 28, a: 0, phase: 0 },
          { kind: 'target', name: 'Tinder', r: 14, a: 112, phase: 110, color: RED },
        ],
      },
      {
        id: 'bolero', name: 'Bolero', hint: 'Slow throws arrive late. Count on it.',
        start: { x: 195, y: 338 },
        belts: [{ a: 148, mid: 60, span: 100 }],
        bodies: [
          { kind: 'sun', r: 27, a: 0, phase: 0 },
          { kind: 'target', name: 'Chili', r: 18, a: 95, phase: 86, color: RED },
          { kind: 'planet', name: 'Abel', r: 17, a: 219, phase: 164, dir: -1, color: TEAL },
        ],
      },
      {
        id: 'quickstep', name: 'Quickstep', hint: 'It turns fast. Pick your beat before you touch.',
        start: { x: -338, y: -195 },
        belts: [{ a: 160, mid: 210, span: 90 }],
        bodies: [
          { kind: 'sun', r: 29, a: 0, phase: 0 },
          { kind: 'target', name: 'Torch', r: 15, a: 101, phase: 159, color: RED },
        ],
      },
      {
        id: 'flamenco', name: 'Flamenco', hint: 'Someone else is on the dance floor.',
        start: { x: -195, y: -338 },
        belts: [{ a: 152, mid: 240, span: 80 }],
        bodies: [
          { kind: 'sun', r: 27, a: 0, phase: 0 },
          { kind: 'target', name: 'Cerise', r: 14, a: 96, phase: 59, dir: -1, color: RED },
          { kind: 'planet', name: 'Bora', r: 22, a: 242, phase: 118, color: SAND },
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
      {
        id: 'cays', name: 'Cays', hint: 'Every island bends you a little. Add them up.',
        start: { x: -377, y: 101 }, pace: 0.35,
        belts: [{ a: 142, mid: 165, span: 110 }],
        bodies: [
          { kind: 'sun', r: 16, a: 0, phase: 0 },
          { kind: 'target', name: 'Lava', r: 19, a: 104, phase: 156, color: RED },
          { kind: 'planet', name: 'Cleo', r: 23, a: 198, phase: 264, color: BLUE },
          { kind: 'planet', name: 'Dax', r: 31, a: 198, phase: 86, color: ROSE },
          { kind: 'planet', name: 'Edda', r: 26, a: 296, phase: 318, dir: -1, color: TEAL },
          { kind: 'planet', name: 'Finn', r: 19, a: 296, phase: 70, dir: -1, color: SAND },
          { kind: 'planet', name: 'Gita', r: 30, a: 296, phase: 187, dir: -1, color: BLUE },
        ],
      },
      {
        id: 'strait', name: 'Strait', hint: 'Find a gap and trust the pull on both sides.',
        start: { x: -377, y: 101 }, pace: 0.35,
        belts: [{ a: 139, mid: 165, span: 110 }],
        bodies: [
          { kind: 'sun', r: 19, a: 0, phase: 0 },
          { kind: 'target', name: 'Brand', r: 21, a: 101, phase: 338, dir: -1, color: RED },
          { kind: 'planet', name: 'Hugo', r: 21, a: 188, phase: 31, dir: -1, color: ROSE },
          { kind: 'planet', name: 'Iris', r: 29, a: 188, phase: 210, dir: -1, color: TEAL },
          { kind: 'planet', name: 'Jude', r: 21, a: 281, phase: 343, dir: -1, color: SAND },
          { kind: 'planet', name: 'Kian', r: 19, a: 281, phase: 77, dir: -1, color: BLUE },
          { kind: 'planet', name: 'Lena', r: 26, a: 281, phase: 172, dir: -1, color: ROSE },
          { kind: 'planet', name: 'Milo', r: 26, a: 281, phase: 241, dir: -1, color: TEAL },
        ],
      },
      {
        id: 'fjord', name: 'Fjord', hint: 'Nothing moves fast here. Take your time.',
        start: { x: -276, y: 276 }, pace: 0.35,
        belts: [{ a: 126, mid: 135, span: 120 }],
        bodies: [
          { kind: 'sun', r: 18, a: 0, phase: 0 },
          { kind: 'target', name: 'Rouge', r: 20, a: 88, phase: 131, dir: -1, color: RED },
          { kind: 'planet', name: 'Nico', r: 24, a: 177, phase: 96, dir: -1, color: SAND },
          { kind: 'planet', name: 'Odin', r: 28, a: 177, phase: 269, dir: -1, color: BLUE },
          { kind: 'planet', name: 'Petra', r: 31, a: 268, phase: 254, color: ROSE },
          { kind: 'planet', name: 'Quin', r: 24, a: 268, phase: 354, color: TEAL },
          { kind: 'planet', name: 'Rolf', r: 30, a: 268, phase: 73, color: SAND },
          { kind: 'planet', name: 'Suki', r: 29, a: 268, phase: 166, color: BLUE },
        ],
      },
      {
        id: 'maelstrom', name: 'Maelstrom', hint: 'Turn, turn again, then fall in.',
        start: { x: -276, y: -276 }, pace: 0.35,
        belts: [{ a: 138, mid: 225, span: 120 }],
        bodies: [
          { kind: 'sun', r: 18, a: 0, phase: 0 },
          { kind: 'target', name: 'Adobe', r: 19, a: 100, phase: 40, dir: -1, color: RED },
          { kind: 'planet', name: 'Tove', r: 20, a: 188, phase: 188, dir: -1, color: ROSE },
          { kind: 'planet', name: 'Uma', r: 26, a: 188, phase: 306, dir: -1, color: TEAL },
          { kind: 'planet', name: 'Vito', r: 28, a: 188, phase: 89, dir: -1, color: SAND },
          { kind: 'planet', name: 'Wren', r: 24, a: 276, phase: 140, dir: -1, color: BLUE },
          { kind: 'planet', name: 'Xan', r: 31, a: 276, phase: 239, dir: -1, color: ROSE },
          { kind: 'planet', name: 'Yara', r: 27, a: 276, phase: 21, dir: -1, color: TEAL },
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
      {
        id: 'trapdoor', name: 'Trapdoor', hint: 'In on one side, out on the other.',
        start: { x: 390, y: 0 }, pace: 0.45,
        belts: [{ a: 208, mid: 0, span: 360 }],
        bodies: [
          { kind: 'sun', r: 21, a: 0, phase: 0 },
          { kind: 'target', name: 'Hearth', r: 19, a: 91, phase: 193, color: RED },
          { kind: 'hole', r: 26, a: 274, phase: 240, link: 3 },
          { kind: 'hole', r: 26, a: 163, phase: 300, link: 2 },
        ],
      },
      {
        id: 'culvert', name: 'Culvert', hint: 'A planet shares the road with the tunnel.',
        start: { x: 101, y: 377 }, pace: 0.45,
        belts: [{ a: 221, mid: 75, span: 290 }],
        bodies: [
          { kind: 'sun', r: 21, a: 0, phase: 0 },
          { kind: 'target', name: 'Pepper', r: 19, a: 101, phase: 145, color: RED },
          { kind: 'hole', r: 27, a: 298, phase: 220, dir: -1, link: 3 },
          { kind: 'hole', r: 27, a: 176, phase: 160, dir: -1, link: 2 },
          { kind: 'planet', name: 'Zeno', r: 19, a: 298, phase: 344, dir: -1, color: SAND },
        ],
      },
      {
        id: 'catacomb', name: 'Catacomb', hint: 'Come in fast and you go out fast.',
        start: { x: -338, y: -195 }, pace: 0.45,
        belts: [{ a: 225, mid: 210, span: 290 }],
        bodies: [
          { kind: 'sun', r: 19, a: 0, phase: 0 },
          { kind: 'target', name: 'Sorrel', r: 16, a: 92, phase: 32, dir: -1, color: RED },
          { kind: 'hole', r: 25, a: 309, phase: 279, dir: -1, link: 3 },
          { kind: 'hole', r: 25, a: 180, phase: 201, dir: -1, link: 2 },
          { kind: 'planet', name: 'Alma', r: 21, a: 309, phase: 64, dir: -1, color: BLUE },
        ],
      },
      {
        id: 'oubliette', name: 'Oubliette', hint: 'Line up the exit first. Then find the way in.',
        start: { x: -390, y: 0 }, pace: 0.45,
        belts: [{ a: 221, mid: 180, span: 260 }],
        bodies: [
          { kind: 'sun', r: 16, a: 0, phase: 0 },
          { kind: 'target', name: 'Beet', r: 18, a: 82, phase: 104, color: RED },
          { kind: 'hole', r: 22, a: 305, phase: 321, dir: -1, link: 3 },
          { kind: 'hole', r: 22, a: 176, phase: 210, dir: -1, link: 2 },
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
      {
        id: 'goliath', name: 'Goliath', hint: 'Its pull reaches further than you think.',
        start: { x: 276, y: 276 },
        belts: [{ a: 176, mid: 45, span: 70 }],
        bodies: [
          { kind: 'sun', r: 30, a: 0, phase: 0 },
          { kind: 'target', name: 'Tanager', r: 16, a: 121, phase: 58, color: RED },
          { kind: 'planet', name: 'Bodo', r: 31, a: 265, phase: 179, color: ROSE, ring: true },
        ],
      },
      {
        id: 'behemoth', name: 'Behemoth', hint: 'Sometimes the short way is past the giant.',
        start: { x: 101, y: 377 },
        belts: [{ a: 175, mid: 75, span: 80 }],
        bodies: [
          { kind: 'sun', r: 34, a: 0, phase: 0 },
          { kind: 'target', name: 'Pomelo', r: 18, a: 124, phase: 195, dir: -1, color: RED },
          { kind: 'planet', name: 'Cyra', r: 30, a: 264, phase: 200, dir: -1, color: TEAL, ring: true },
        ],
      },
      {
        id: 'hyperion', name: 'Hyperion', hint: 'Let it go by, then follow.',
        start: { x: 195, y: -338 },
        belts: [{ a: 184, mid: 300, span: 70 }],
        bodies: [
          { kind: 'sun', r: 27, a: 0, phase: 0 },
          { kind: 'target', name: 'Firth', r: 17, a: 127, phase: 104, color: RED },
          { kind: 'planet', name: 'Dov', r: 28, a: 282, phase: 68, dir: -1, color: SAND },
        ],
      },
      {
        id: 'juggernaut', name: 'Juggernaut', hint: 'Keep out of its halo unless you mean it.',
        start: { x: -195, y: -338 },
        belts: [{ a: 198, mid: 240, span: 70 }],
        bodies: [
          { kind: 'sun', r: 26, a: 0, phase: 0 },
          { kind: 'target', name: 'Salvia', r: 17, a: 149, phase: 352, dir: -1, color: RED },
          { kind: 'planet', name: 'Emil', r: 33, a: 257, phase: 325, color: BLUE, ring: true },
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
      {
        id: 'catapult', name: 'Catapult', hint: 'Dive at the sun to gather speed.',
        start: { x: -101, y: -377 }, shield: 200,
        belts: [{ a: 165, mid: 255, span: 70 }],
        bodies: [
          { kind: 'sun', r: 33, a: 0, phase: 0 },
          { kind: 'target', name: 'Mars', r: 17, a: 111, phase: 187, dir: -1, color: RED },
          { kind: 'planet', name: 'Fay', r: 33, a: 226, phase: 337, color: ROSE, ring: true },
        ],
      },
      {
        id: 'trebuchet', name: 'Trebuchet', hint: 'A full throw is not always enough. Fall further.',
        start: { x: -390, y: 0 }, shield: 190,
        belts: [{ a: 161, mid: 180, span: 70 }],
        bodies: [
          { kind: 'sun', r: 32, a: 0, phase: 0 },
          { kind: 'target', name: 'Cerasus', r: 15, a: 110, phase: 309, dir: -1, color: RED },
          { kind: 'planet', name: 'Gus', r: 26, a: 218, phase: 289, color: TEAL },
        ],
      },
      {
        id: 'hammer', name: 'Hammer', hint: 'Brush past the sun and strike on the way out.',
        start: { x: -276, y: 276 }, shield: 200,
        belts: [{ a: 170, mid: 135, span: 80 }],
        bodies: [
          { kind: 'sun', r: 35, a: 0, phase: 0 },
          { kind: 'target', name: 'Robin', r: 16, a: 123, phase: 44, dir: -1, color: RED },
          { kind: 'planet', name: 'Hedy', r: 32, a: 264, phase: 346, color: SAND, ring: true },
        ],
      },
      {
        id: 'meteor', name: 'Meteor', hint: 'One narrow moment. Rewind and look for it.',
        start: { x: 338, y: 195 }, shield: 190,
        belts: [{ a: 171, mid: 30, span: 70 }],
        bodies: [
          { kind: 'sun', r: 30, a: 0, phase: 0 },
          { kind: 'target', name: 'Radish', r: 17, a: 116, phase: 332, color: RED },
          { kind: 'planet', name: 'Ilse', r: 30, a: 228, phase: 87, dir: -1, color: BLUE, ring: true },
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
      {
        id: 'gemini', name: 'Gemini', hint: 'Stay wide and the two suns act as one.',
        start: { x: -101, y: -377 },
        belts: [{ a: 223, mid: 255, span: 70 }],
        bodies: [
          { kind: 'sun', r: 22, a: 56, phase: 0 },
          { kind: 'sun', r: 22, a: 56, phase: 180 },
          { kind: 'target', name: 'Currant', r: 17, a: 167, phase: 350, color: RED },
          { kind: 'rock', name: 'the moon', r: 7, a: 40, phase: 129, parent: 2, color: BONE },
        ],
      },
      {
        id: 'tango', name: 'Tango', hint: 'The moon goes around too. Time it.',
        start: { x: 276, y: 276 },
        belts: [{ a: 240, mid: 45, span: 70 }],
        bodies: [
          { kind: 'sun', r: 22, a: 56, phase: 0 },
          { kind: 'sun', r: 22, a: 56, phase: 180 },
          { kind: 'target', name: 'Hematite', r: 16, a: 194, phase: 339, color: RED },
          { kind: 'rock', name: 'the moon', r: 7, a: 40, phase: 348, parent: 2, color: BONE },
        ],
      },
      {
        id: 'pendulum', name: 'Pendulum', hint: 'Planet, moon, suns. One clean curve beats them all.',
        start: { x: 101, y: -377 },
        belts: [{ a: 208, mid: 285, span: 80 }],
        bodies: [
          { kind: 'sun', r: 22, a: 56, phase: 0 },
          { kind: 'sun', r: 22, a: 56, phase: 180 },
          { kind: 'target', name: 'Lobster', r: 16, a: 156, phase: 271, color: RED },
          { kind: 'rock', name: 'the moon', r: 7, a: 40, phase: 276, parent: 2, color: BONE },
          { kind: 'planet', name: 'Jax', r: 22, a: 283, phase: 198, dir: -1, color: ROSE },
        ],
      },
      {
        id: 'helix', name: 'Helix', hint: 'A far target. Let the suns bring you around.',
        start: { x: -338, y: 195 },
        belts: [{ a: 247, mid: 150, span: 70 }],
        bodies: [
          { kind: 'sun', r: 22, a: 56, phase: 0 },
          { kind: 'sun', r: 22, a: 56, phase: 180 },
          { kind: 'target', name: 'Sunset', r: 15, a: 192, phase: 223, dir: -1, color: RED },
          { kind: 'rock', name: 'the moon', r: 7, a: 40, phase: 327, parent: 2, color: BONE },
        ],
      },
    ],
  },
  {
    name: 'Rift', line: 0.5, ghosts: 'none',
    levels: [
      {
        id: 'fissure', name: 'Fissure', hint: 'Two suns behind a wall of rock. The tunnel is the way in.',
        start: { x: -377, y: 101 }, pace: 0.45,
        belts: [{ a: 221, mid: 165, span: 360 }],
        bodies: [
          { kind: 'sun', r: 15, a: 42, phase: 0 },
          { kind: 'sun', r: 15, a: 42, phase: 180 },
          { kind: 'target', name: 'Clay', r: 18, a: 109, phase: 40, dir: -1, color: RED },
          { kind: 'hole', r: 26, a: 281, phase: 293, dir: -1, link: 4 },
          { kind: 'hole', r: 26, a: 176, phase: 267, dir: -1, link: 3 },
        ],
      },
      {
        id: 'breach', name: 'Breach', hint: 'You come out moving. Let the suns finish the turn.',
        start: { x: 338, y: -195 }, pace: 0.45,
        belts: [{ a: 222, mid: 330, span: 360 }],
        bodies: [
          { kind: 'sun', r: 16, a: 42, phase: 0 },
          { kind: 'sun', r: 16, a: 42, phase: 180 },
          { kind: 'target', name: 'Rowan', r: 19, a: 101, phase: 61, color: RED },
          { kind: 'hole', r: 26, a: 283, phase: 216, link: 4 },
          { kind: 'hole', r: 26, a: 177, phase: 247, link: 3 },
        ],
      },
      {
        id: 'chasm', name: 'Chasm', hint: 'Aim for the near mouth, but think about the far one.',
        start: { x: -195, y: 338 }, pace: 0.45,
        belts: [{ a: 216, mid: 120, span: 360 }],
        bodies: [
          { kind: 'sun', r: 18, a: 42, phase: 0 },
          { kind: 'sun', r: 18, a: 42, phase: 180 },
          { kind: 'target', name: 'Fuchsia', r: 20, a: 109, phase: 75, color: RED },
          { kind: 'hole', r: 25, a: 284, phase: 245, link: 4 },
          { kind: 'hole', r: 25, a: 171, phase: 255, link: 3 },
        ],
      },
      {
        id: 'fault-line', name: 'Fault Line', hint: 'Both mouths move. So does everything inside.',
        start: { x: 0, y: 390 }, pace: 0.45,
        belts: [{ a: 218, mid: 90, span: 360 }],
        bodies: [
          { kind: 'sun', r: 18, a: 42, phase: 0 },
          { kind: 'sun', r: 18, a: 42, phase: 180 },
          { kind: 'target', name: 'Barberry', r: 18, a: 104, phase: 236, color: RED },
          { kind: 'hole', r: 26, a: 288, phase: 321, link: 4 },
          { kind: 'hole', r: 26, a: 173, phase: 7, link: 3 },
        ],
      },
      {
        id: 'crevasse', name: 'Crevasse', hint: 'A small change at the entrance is a big one at the exit.',
        start: { x: 0, y: -390 }, pace: 0.45,
        belts: [{ a: 215, mid: 270, span: 360 }],
        bodies: [
          { kind: 'sun', r: 18, a: 42, phase: 0 },
          { kind: 'sun', r: 18, a: 42, phase: 180 },
          { kind: 'target', name: 'Cochineal', r: 18, a: 106, phase: 107, dir: -1, color: RED },
          { kind: 'hole', r: 23, a: 287, phase: 338, dir: -1, link: 4 },
          { kind: 'hole', r: 23, a: 170, phase: 208, dir: -1, link: 3 },
        ],
      },
      {
        id: 'gorge', name: 'Gorge', hint: 'Watch where the inner mouth will be, not where it is.',
        start: { x: 101, y: 377 }, pace: 0.45,
        belts: [{ a: 227, mid: 75, span: 360 }],
        bodies: [
          { kind: 'sun', r: 16, a: 42, phase: 0 },
          { kind: 'sun', r: 16, a: 42, phase: 180 },
          { kind: 'target', name: 'Jasper', r: 19, a: 106, phase: 25, dir: -1, color: RED },
          { kind: 'hole', r: 25, a: 297, phase: 133, dir: -1, link: 4 },
          { kind: 'hole', r: 25, a: 182, phase: 127, dir: -1, link: 3 },
        ],
      },
      {
        id: 'hollow', name: 'Hollow', hint: 'The suns can throw you back out. Come in steady.',
        start: { x: 0, y: 390 }, pace: 0.45,
        belts: [{ a: 231, mid: 90, span: 360 }],
        bodies: [
          { kind: 'sun', r: 17, a: 42, phase: 0 },
          { kind: 'sun', r: 17, a: 42, phase: 180 },
          { kind: 'target', name: 'Zinnia', r: 19, a: 102, phase: 61, color: RED },
          { kind: 'hole', r: 26, a: 305, phase: 204, dir: -1, link: 4 },
          { kind: 'hole', r: 26, a: 186, phase: 120, dir: -1, link: 3 },
        ],
      },
      {
        id: 'event-horizon', name: 'Event Horizon', hint: 'The hardest crossing. One step at a time.',
        start: { x: -338, y: 195 }, pace: 0.45,
        belts: [{ a: 222, mid: 150, span: 360 }],
        bodies: [
          { kind: 'sun', r: 17, a: 42, phase: 0 },
          { kind: 'sun', r: 17, a: 42, phase: 180 },
          { kind: 'target', name: 'Tomato', r: 20, a: 109, phase: 318, dir: -1, color: RED },
          { kind: 'hole', r: 27, a: 285, phase: 86, link: 4 },
          { kind: 'hole', r: 27, a: 177, phase: 238, link: 3 },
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
        id: 'nightfall', name: 'Nightfall', hint: 'A quick target and no line. Feel the beat.',
        start: { x: 276, y: 276 },
        belts: [{ a: 165, mid: 45, span: 80 }],
        bodies: [
          { kind: 'sun', r: 27, a: 0, phase: 0 },
          { kind: 'target', name: 'Bordeaux', r: 14, a: 113, phase: 128, dir: -1, color: RED },
        ],
      },
      {
        id: 'umbra', name: 'Umbra', hint: 'There is a giant out there. Remember its reach.',
        start: { x: -390, y: 0 },
        belts: [{ a: 202, mid: 170, span: 90 }],
        bodies: [
          { kind: 'sun', r: 34, a: 0, phase: 0 },
          { kind: 'target', name: 'Carnelian', r: 17, a: 151, phase: 331, dir: -1, color: RED },
          { kind: 'planet', name: 'Kira', r: 28, a: 258, phase: 321, color: TEAL },
        ],
      },
      {
        id: 'two-lanterns', name: 'Two Lanterns', hint: 'Two suns and a moon, by heart.',
        start: { x: 338, y: 195 },
        belts: [{ a: 195, mid: 30, span: 70 }],
        bodies: [
          { kind: 'sun', r: 22, a: 56, phase: 0 },
          { kind: 'sun', r: 22, a: 56, phase: 180 },
          { kind: 'target', name: 'Flint', r: 16, a: 145, phase: 139, dir: -1, color: RED },
          { kind: 'rock', name: 'the moon', r: 7, a: 40, phase: 78, parent: 2, color: BONE },
        ],
      },
      {
        id: 'blackout', name: 'Blackout', hint: 'Through the tunnel without a light.',
        start: { x: 377, y: -101 }, pace: 0.45,
        belts: [{ a: 217, mid: 345, span: 360 }],
        bodies: [
          { kind: 'sun', r: 16, a: 42, phase: 0 },
          { kind: 'sun', r: 16, a: 42, phase: 180 },
          { kind: 'target', name: 'Furnace', r: 19, a: 107, phase: 177, color: RED },
          { kind: 'hole', r: 26, a: 282, phase: 252, link: 4 },
          { kind: 'hole', r: 26, a: 172, phase: 278, link: 3 },
        ],
      },
      {
        id: 'perihelion', name: 'Perihelion', hint: 'The last one. Everything you know, in the dark.',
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
