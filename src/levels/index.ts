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
}

const RED = '#ff4b3e', SAND = '#e3b778', TEAL = '#5fb8ad', ROSE = '#e58fa0', BONE = '#d9d3c0', BLUE = '#6f9fd8';

// Salvo «Umbral», que enseña a apuntar, ningún nivel debe poder ganarse con un tiro recto:
// lo comprueba test/check-level.ts. Candidatos nuevos: scripts/search.ts.
export const WORLDS: World[] = [
  {
    name: 'Primera luz', line: 20, ghosts: 'all',
    levels: [
      {
        id: 'umbral', name: 'Umbral', hint: 'Arrastra para apuntar. Al tocar, el tiempo se congela.',
        start: { x: -390, y: 0 },
        bodies: [
          { kind: 'sun', r: 30, a: 0, phase: 0 },
          { kind: 'target', name: 'Ruber', r: 18, a: 190, phase: 120, color: RED },
        ],
      },
      {
        id: 'veta-2', name: 'Veta', hint: 'Las rocas tapan el camino recto. Rodéalas y deja que el sol te doble.',
        start: { x: 377, y: 101 },
        belts: [{ a: 174, mid: 15, span: 80 }],
        bodies: [
          { kind: 'sun', r: 48, a: 0, phase: 0 },
          { kind: 'target', name: 'Carmín', r: 19, a: 114, phase: 48, color: RED },
        ],
      },
      {
        id: 'recodo', name: 'Recodo', hint: 'Cuanto más lento vas, más te curva la gravedad.',
        start: { x: -276, y: 276 },
        belts: [{ a: 174, mid: 135, span: 80 }],
        bodies: [
          { kind: 'sun', r: 45, a: 0, phase: 0 },
          { kind: 'target', name: 'Grana', r: 17, a: 126, phase: 37, color: RED },
        ],
      },
      {
        id: 'ribera', name: 'Ribera', hint: 'Pasar cerca del sol dobla mucho; pasar lejos, poco.',
        start: { x: 195, y: 338 },
        belts: [{ a: 176, mid: 60, span: 90 }],
        bodies: [
          { kind: 'sun', r: 44, a: 0, phase: 0 },
          { kind: 'target', name: 'Bermejo', r: 16, a: 121, phase: 70, color: RED },
        ],
      },
      {
        id: 'estribo', name: 'Estribo', hint: 'El halo marca dónde tira de verdad cada planeta.',
        start: { x: 0, y: 390 },
        belts: [{ a: 166, mid: 90, span: 80 }],
        bodies: [
          { kind: 'sun', r: 45, a: 0, phase: 0 },
          { kind: 'target', name: 'Almagre', r: 14, a: 119, phase: 263, dir: -1, color: RED },
          { kind: 'planet', name: 'Oda', r: 21, a: 277, phase: 184, dir: -1, color: TEAL },
        ],
      },
    ],
  },
  {
    name: 'Danza', line: 6, ghosts: 'all',
    levels: [
      {
        id: 'vals-2', name: 'Vals', hint: 'La línea se acorta. Fíjate en dónde acaba y hacia dónde apunta.',
        start: { x: -101, y: 377 },
        belts: [{ a: 175, mid: 105, span: 90 }],
        bodies: [
          { kind: 'sun', r: 45, a: 0, phase: 0 },
          { kind: 'target', name: 'Escarlata', r: 17, a: 127, phase: 311, color: RED },
          { kind: 'planet', name: 'Lido', r: 18, a: 260, phase: 125, dir: -1, color: SAND },
        ],
      },
      {
        id: 'giga', name: 'Giga', hint: 'Todo se mueve: elige bien cuándo tocar.',
        start: { x: -276, y: -276 },
        belts: [{ a: 183, mid: 225, span: 80 }],
        bodies: [
          { kind: 'sun', r: 45, a: 0, phase: 0 },
          { kind: 'target', name: 'Minio', r: 18, a: 129, phase: 175, color: RED },
          { kind: 'planet', name: 'Magno', r: 20, a: 258, phase: 278, dir: -1, color: BLUE },
        ],
      },
      {
        id: 'polca', name: 'Polca', hint: 'El planeta azul puede estorbar o ayudar. Depende del momento.',
        start: { x: 101, y: -377 },
        belts: [{ a: 168, mid: 285, span: 90 }],
        bodies: [
          { kind: 'sun', r: 42, a: 0, phase: 0 },
          { kind: 'target', name: 'Rubí', r: 19, a: 116, phase: 19, dir: -1, color: RED },
          { kind: 'planet', name: 'Tole', r: 23, a: 236, phase: 259, color: BLUE },
        ],
      },
      {
        id: 'mazurca', name: 'Mazurca', hint: 'Objetivo rápido y cercano al sol.',
        start: { x: 377, y: 101 },
        belts: [{ a: 160, mid: 15, span: 100 }],
        bodies: [
          { kind: 'sun', r: 46, a: 0, phase: 0 },
          { kind: 'target', name: 'Cinabrio', r: 18, a: 107, phase: 63, color: RED },
          { kind: 'planet', name: 'Iva', r: 20, a: 241, phase: 230, color: TEAL },
        ],
      },
      {
        id: 'tarantela', name: 'Tarantela', hint: 'El más veloz. Apunta a donde estará, no a donde está.',
        start: { x: 0, y: 390 },
        belts: [{ a: 152, mid: 90, span: 110 }],
        bodies: [
          { kind: 'sun', r: 44, a: 0, phase: 0 },
          { kind: 'target', name: 'Granate', r: 17, a: 102, phase: 345, color: RED },
        ],
      },
    ],
  },
  {
    name: 'Gigantes', line: 4, ghosts: 'target',
    levels: [
      {
        id: 'coloso-2', name: 'Coloso', hint: 'Un gigante dobla el camino. Aprovéchalo o esquívalo.',
        start: { x: -195, y: 338 },
        belts: [{ a: 168, mid: 130, span: 90 }],
        bodies: [
          { kind: 'sun', r: 39, a: 0, phase: 0 },
          { kind: 'target', name: 'Amapola', r: 17, a: 123, phase: 170, color: RED },
          { kind: 'planet', name: 'Brazo', r: 32, a: 256, phase: 33, color: SAND, ring: true },
        ],
      },
      {
        id: 'titan', name: 'Titán', hint: 'Solo ves el fantasma del objetivo. El gigante también se habrá movido.',
        start: { x: -101, y: 377 },
        belts: [{ a: 163, mid: 105, span: 90 }],
        bodies: [
          { kind: 'sun', r: 44, a: 0, phase: 0 },
          { kind: 'target', name: 'Brasa', r: 18, a: 113, phase: 107, dir: -1, color: RED },
          { kind: 'planet', name: 'Sorel', r: 26, a: 278, phase: 66, color: BLUE, ring: true },
        ],
      },
      {
        id: 'eclipse-2', name: 'Eclipse', hint: 'Compara cada tiro con la estela anterior.',
        start: { x: -377, y: 101 },
        belts: [{ a: 166, mid: 165, span: 110 }],
        bodies: [
          { kind: 'sun', r: 44, a: 0, phase: 0 },
          { kind: 'target', name: 'Lacre', r: 18, a: 119, phase: 355, color: RED },
          { kind: 'planet', name: 'Ulmo', r: 29, a: 224, phase: 7, dir: -1, color: ROSE, ring: true },
        ],
      },
      {
        id: 'atlas', name: 'Atlas', hint: 'Prueba por los dos lados del cinturón.',
        start: { x: -276, y: 276 },
        belts: [{ a: 185, mid: 135, span: 80 }],
        bodies: [
          { kind: 'sun', r: 37, a: 0, phase: 0 },
          { kind: 'target', name: 'Coral', r: 18, a: 128, phase: 130, color: RED },
          { kind: 'planet', name: 'Neva', r: 28, a: 296, phase: 183, dir: -1, color: TEAL, ring: true },
        ],
      },
      {
        id: 'leviatan', name: 'Leviatán', hint: 'El gigante ronda justo por donde quieres pasar.',
        start: { x: -101, y: -377 },
        belts: [{ a: 170, mid: 245, span: 110 }],
        bodies: [
          { kind: 'sun', r: 41, a: 0, phase: 0 },
          { kind: 'target', name: 'Teja', r: 16, a: 124, phase: 260, dir: -1, color: RED },
          { kind: 'planet', name: 'Orsa', r: 30, a: 235, phase: 149, dir: -1, color: SAND, ring: true },
        ],
      },
    ],
  },
  {
    name: 'Honda', line: 2.5, ghosts: 'none',
    levels: [
      {
        id: 'honda-2', name: 'Honda', hint: 'Blindado: solo se rompe a gran velocidad. Cuanto más cerca del sol pases, más corres.',
        start: { x: -101, y: -377 }, shield: 180,
        belts: [{ a: 162, mid: 245, span: 90 }],
        bodies: [
          { kind: 'sun', r: 47, a: 0, phase: 0 },
          { kind: 'target', name: 'Guinda', r: 16, a: 116, phase: 192, dir: -1, color: RED },
          { kind: 'planet', name: 'Duna', r: 32, a: 298, phase: 170, dir: -1, color: BLUE, ring: true },
        ],
      },
      {
        id: 'latigo', name: 'Látigo', hint: 'Mira la barra de velocidad: la marca es lo que pide el blindaje.',
        start: { x: 101, y: 377 }, shield: 160,
        belts: [{ a: 177, mid: 75, span: 90 }],
        bodies: [
          { kind: 'sun', r: 47, a: 0, phase: 0 },
          { kind: 'target', name: 'Púrpura', r: 17, a: 132, phase: 277, dir: -1, color: RED },
          { kind: 'planet', name: 'Selva', r: 26, a: 275, phase: 143, color: ROSE, ring: true },
        ],
      },
      {
        id: 'yunque', name: 'Yunque', hint: 'Un planeta en marcha también puede darte impulso.',
        start: { x: -276, y: -276 }, shield: 160,
        belts: [{ a: 188, mid: 215, span: 90 }],
        bodies: [
          { kind: 'sun', r: 40, a: 0, phase: 0 },
          { kind: 'target', name: 'Arrebol', r: 19, a: 133, phase: 316, dir: -1, color: RED },
          { kind: 'planet', name: 'Cobre', r: 31, a: 289, phase: 281, color: TEAL, ring: true },
        ],
      },
      {
        id: 'ariete', name: 'Ariete', hint: 'Si no ves un buen tiro, deja correr el tiempo.',
        start: { x: -101, y: -377 }, shield: 170,
        belts: [{ a: 160, mid: 255, span: 90 }],
        bodies: [
          { kind: 'sun', r: 41, a: 0, phase: 0 },
          { kind: 'target', name: 'Cereza', r: 18, a: 113, phase: 49, dir: -1, color: RED },
          { kind: 'planet', name: 'Marea', r: 29, a: 244, phase: 100, color: SAND, ring: true },
        ],
      },
      {
        id: 'trueno', name: 'Trueno', hint: 'El blindaje más duro. Busca el momento.',
        start: { x: 276, y: 276 }, shield: 180,
        belts: [{ a: 166, mid: 45, span: 90 }],
        bodies: [
          { kind: 'sun', r: 39, a: 0, phase: 0 },
          { kind: 'target', name: 'Óxido', r: 19, a: 110, phase: 44, dir: -1, color: RED },
          { kind: 'planet', name: 'Talo', r: 32, a: 286, phase: 77, dir: -1, color: BLUE, ring: true },
        ],
      },
    ],
  },
  {
    name: 'Binario', line: 1, ghosts: 'none',
    levels: [
      {
        id: 'gemelos-2', name: 'Gemelos', hint: 'Dos soles que giran. De lejos tiran como uno solo.',
        start: { x: -338, y: -195 },
        belts: [{ a: 216, mid: 210, span: 80 }],
        bodies: [
          { kind: 'sun', r: 30, a: 58, phase: 0 },
          { kind: 'sun', r: 30, a: 58, phase: 180 },
          { kind: 'target', name: 'Rescoldo', r: 19, a: 167, phase: 253, color: RED },
        ],
      },
      {
        id: 'espejo', name: 'Espejo', hint: 'La línea solo te enseña la salida. El resto es intuición.',
        start: { x: 195, y: 338 },
        belts: [{ a: 203, mid: 60, span: 80 }],
        bodies: [
          { kind: 'sun', r: 30, a: 58, phase: 0 },
          { kind: 'sun', r: 30, a: 58, phase: 180 },
          { kind: 'target', name: 'Fresa', r: 15, a: 154, phase: 267, dir: -1, color: RED },
        ],
      },
      {
        id: 'dueto', name: 'Dueto', hint: 'Una luna hace de escudo del objetivo.',
        start: { x: 377, y: 101 },
        belts: [{ a: 208, mid: 15, span: 80 }],
        bodies: [
          { kind: 'sun', r: 30, a: 58, phase: 0 },
          { kind: 'sun', r: 30, a: 58, phase: 180 },
          { kind: 'target', name: 'Pimentón', r: 18, a: 156, phase: 128, dir: -1, color: RED },
          { kind: 'rock', name: 'la luna', r: 7, a: 40, phase: 176, parent: 2, color: BONE },
        ],
      },
      {
        id: 'trenza', name: 'Trenza', hint: 'Luna, planeta y dos soles. Paciencia.',
        start: { x: 276, y: -276 },
        belts: [{ a: 206, mid: 315, span: 80 }],
        bodies: [
          { kind: 'sun', r: 30, a: 58, phase: 0 },
          { kind: 'sun', r: 30, a: 58, phase: 180 },
          { kind: 'target', name: 'Sanguina', r: 16, a: 155, phase: 176, dir: -1, color: RED },
          { kind: 'rock', name: 'la luna', r: 7, a: 40, phase: 64, parent: 2, color: BONE },
          { kind: 'planet', name: 'Bruma', r: 19, a: 289, phase: 44, color: ROSE },
        ],
      },
      {
        id: 'nudo', name: 'Nudo', hint: 'Corrige poco a poco: un grado cambia mucho.',
        start: { x: 195, y: -338 },
        belts: [{ a: 199, mid: 310, span: 90 }],
        bodies: [
          { kind: 'sun', r: 30, a: 58, phase: 0 },
          { kind: 'sun', r: 30, a: 58, phase: 180 },
          { kind: 'target', name: 'Magma', r: 15, a: 153, phase: 112, color: RED },
          { kind: 'rock', name: 'la luna', r: 7, a: 40, phase: 150, parent: 2, color: BONE },
          { kind: 'planet', name: 'Lince', r: 22, a: 256, phase: 239, color: TEAL },
        ],
      },
    ],
  },
  {
    name: 'A ciegas', line: 0, ghosts: 'none',
    levels: [
      {
        id: 'penumbra', name: 'Penumbra', hint: 'Solo tienes la flecha y lo que has aprendido.',
        start: { x: -338, y: 195 },
        belts: [{ a: 171, mid: 140, span: 90 }],
        bodies: [
          { kind: 'sun', r: 41, a: 0, phase: 0 },
          { kind: 'target', name: 'Clavel', r: 17, a: 126, phase: 304, dir: -1, color: RED },
          { kind: 'planet', name: 'Norte', r: 23, a: 226, phase: 23, color: SAND },
        ],
      },
      {
        id: 'sima', name: 'Sima', hint: 'Sin planetas que estorben: tú, el sol y las rocas.',
        start: { x: -338, y: 195 },
        belts: [{ a: 205, mid: 150, span: 80 }],
        bodies: [
          { kind: 'sun', r: 38, a: 0, phase: 0 },
          { kind: 'target', name: 'Fragua', r: 16, a: 157, phase: 140, dir: -1, color: RED },
        ],
      },
      {
        id: 'vigia', name: 'Vigía', hint: 'Usa la estela: es tu única línea.',
        start: { x: 377, y: -101 },
        belts: [{ a: 189, mid: 345, span: 80 }],
        bodies: [
          { kind: 'sun', r: 44, a: 0, phase: 0 },
          { kind: 'target', name: 'Ocaso', r: 17, a: 143, phase: 40, color: RED },
          { kind: 'planet', name: 'Ágata', r: 23, a: 240, phase: 264, color: BLUE },
        ],
      },
      {
        id: 'abismo', name: 'Abismo', hint: 'Recuerda: lento curva más.',
        start: { x: 338, y: 195 },
        belts: [{ a: 205, mid: 10, span: 110 }],
        bodies: [
          { kind: 'sun', r: 30, a: 58, phase: 0 },
          { kind: 'sun', r: 30, a: 58, phase: 180 },
          { kind: 'target', name: 'Rojo', r: 16, a: 157, phase: 55, dir: -1, color: RED },
          { kind: 'planet', name: 'Vela', r: 24, a: 269, phase: 146, color: ROSE },
        ],
      },
      {
        id: 'perihelio', name: 'Perihelio', hint: 'El último. Todo lo que sabes, a oscuras.',
        start: { x: -276, y: 276 },
        belts: [{ a: 191, mid: 125, span: 120 }],
        bodies: [
          { kind: 'sun', r: 41, a: 0, phase: 0 },
          { kind: 'target', name: 'Ascua', r: 16, a: 134, phase: 198, dir: -1, color: RED },
        ],
      },
    ],
  },
];

export const LEVELS: Level[] = WORLDS.flatMap((w) => w.levels.map((l) => ({ ...l, world: w.name, line: w.line, ghosts: w.ghosts })));
