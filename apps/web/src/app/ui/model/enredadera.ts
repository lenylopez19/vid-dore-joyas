/**
 * LA FORMA DEL BRAZALETE ENREDADERA, en tres dimensiones.
 *
 * No hay archivo de modelo: el brazalete se arma aquí con números, mirando sus
 * fotos. Un aro cerrado con seis circonias ovaladas en su engaste de cuatro
 * uñas, el broche de caja y, entre pieza y pieza, el tallo ondulado con dos
 * hojas (circonias en forma de hoja), una a cada lado.
 *
 * Es un dibujo fiel al diseño, no una medición: la ficha del fabricante no
 * trae el largo ni cuántas piedras lleva. Por eso la tienda lo presenta como
 * «Modelo 3D», con la foto al lado.
 *
 * Las medidas van en centímetros. Todo se dibuja primero «en plano», como el
 * brazalete estirado sobre la mesa (`s` a lo largo, `y` a lo ancho, `z` hacia
 * fuera de la muñeca), y después se enrolla en el aro.
 *
 * Aquí no hay nada del navegador: son números, y se prueban sin pantalla.
 */

export type Vec3 = readonly [number, number, number];
type Point = readonly [number, number];

/** Radio del aro: unos 18 cm de largo, el de una muñeca. */
export const RADIUS = 2.9;
/** Hasta dónde llega lo que más sobresale, para encuadrar la cámara. */
export const OUTER_RADIUS = RADIUS + 0.5;
/** Las piezas del aro: el broche y seis ovaladas. */
const NODES = 7;
const STEP = (2 * Math.PI * RADIUS) / NODES;

/**
 * Medias medidas de las piedras, tomadas de las fotos con la muñeca de
 * referencia: la ovalada ronda 10 × 7 mm y la hoja 7 × 3 mm.
 */
const OVAL = { a: 0.5, b: 0.37, z: 0.32 } as const;
const LEAF = { a: 0.34, b: 0.155, z: 0.2 } as const;
/** El broche de caja. */
const CLASP = { a: 0.55, b: 0.26, c: 0.13, z: 0.14 } as const;
/** El tallo: por dónde va, cuánto ondula y su grosor. */
const STEM = { z: 0.09, wave: 0.16, radius: 0.062 } as const;

/** Cuántos lados tiene el contorno de cada piedra (par: la mesa lleva la mitad). */
const FACETS = 16;
/** Números por vértice de piedra: sitio, cara, sitio dentro de la piedra, sus dos ejes y su turno. */
export const GEM_STRIDE = 16;
/**
 * Cuántos turnos de color hay: cada piedra lleva uno, de 0 a 7, y quien pinta
 * le da a cada turno un color del brazalete (`turno % colores`).
 */
export const GEM_TURNS = NODES + 1;
/** Números por vértice de metal: sitio y cara. */
export const METAL_STRIDE = 6;

/** Dónde puede saltar un destello: el centro de la mesa de cada piedra. */
export interface Sparkle {
  position: Vec3;
  /** Hacia dónde mira la mesa. */
  normal: Vec3;
  /** Las ovaladas destellan más que las hojas. */
  size: number;
}

export interface BraceletGeometry {
  /** El oro: tallos, engastes, uñas y broche. Triángulos con índice. */
  metal: { vertices: Float32Array; indices: Uint32Array };
  /** Las piedras: cada cara con sus tres vértices, para que se vea tallada. */
  gems: { vertices: Float32Array; count: number };
  sparkles: readonly Sparkle[];
}

/** Lleva un punto y su cara del dibujo a su sitio en el aro. */
type Place = (point: Vec3, normal: Vec3) => readonly [Vec3, Vec3];

/** Enrolla el dibujo plano en el aro: lo que es largo (el tallo) se curva con él. */
const bent: Place = ([s, y, z], [ns, ny, nz]) => {
  const angle = s / RADIUS;
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  return [
    [sin * (RADIUS + z), y, cos * (RADIUS + z)],
    [cos * ns + sin * nz, ny, -sin * ns + cos * nz],
  ];
};

/**
 * Coloca una pieza rígida (una piedra y su engaste no se doblan): centrada en
 * `s`, a la altura `y`, girada `turn` sobre la banda y tangente al aro.
 */
function rigid(s: number, y: number, turn: number): Place {
  const angle = s / RADIUS;
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  const tc = Math.cos(turn);
  const ts = Math.sin(turn);
  const rotate = ([px, py, pz]: Vec3): Vec3 => {
    const bx = px * tc - py * ts;
    const by = px * ts + py * tc;
    return [cos * bx + sin * pz, by, -sin * bx + cos * pz];
  };
  return (point, normal) => {
    const [x, py, z] = rotate(point);
    return [[x + sin * RADIUS, py + y, z + cos * RADIUS], rotate(normal)];
  };
}

function normalize([x, y, z]: Vec3): Vec3 {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
}

/** El oro: vértices compartidos, para que la luz resbale sin aristas. */
class Metal {
  readonly data: number[] = [];
  readonly indices: number[] = [];
  private count = 0;

  add(place: Place, point: Vec3, normal: Vec3): number {
    const [p, n] = place(point, normal);
    this.data.push(p[0], p[1], p[2], n[0], n[1], n[2]);
    return this.count++;
  }

  quad(a: number, b: number, c: number, d: number): void {
    this.indices.push(a, b, c, a, c, d);
  }

  /** Une dos anillos de vértices con una banda de caras. */
  band(from: readonly number[], to: readonly number[]): void {
    for (let k = 0; k < from.length; k++) {
      const next = (k + 1) % from.length;
      this.quad(from[k], from[next], to[next], to[k]);
    }
  }
}

/**
 * Un alambre que sigue un camino dibujado sobre la banda, a la altura `z`:
 * el tallo, el aro de un engaste, el rabito de una hoja.
 */
function wire(
  metal: Metal,
  place: Place,
  path: readonly Point[],
  z: number,
  radius: number,
  closed: boolean,
  sides = 8,
): void {
  const last = path.length - 1;
  let previous: number[] | null = null;
  let first: number[] | null = null;
  for (let i = 0; i <= last; i++) {
    const before = path[closed ? (i + last) % path.length : Math.max(i - 1, 0)];
    const after = path[closed ? (i + 1) % path.length : Math.min(i + 1, last)];
    const length = Math.hypot(after[0] - before[0], after[1] - before[1]) || 1;
    // A un lado del camino, sobre la banda; el otro lado del alambre es `z`.
    const sideX = -(after[1] - before[1]) / length;
    const sideY = (after[0] - before[0]) / length;
    const ring: number[] = [];
    for (let k = 0; k < sides; k++) {
      const turn = (k / sides) * 2 * Math.PI;
      const c = Math.cos(turn);
      const s = Math.sin(turn);
      const normal: Vec3 = [sideX * c, sideY * c, s];
      ring.push(
        metal.add(
          place,
          [path[i][0] + normal[0] * radius, path[i][1] + normal[1] * radius, z + s * radius],
          normal,
        ),
      );
    }
    if (previous) metal.band(previous, ring);
    first ??= ring;
    previous = ring;
  }
  if (closed && previous && first) metal.band(previous, first);
}

/** Una uña: un cilindro que sube de `from` a `to` y acaba redondeado. */
function prong(
  metal: Metal,
  place: Place,
  [x, y]: Point,
  from: number,
  to: number,
  radius: number,
  sides = 8,
): void {
  // Cada anillo: a qué altura va, cuánto abre y cuánto mira hacia arriba.
  const rings: readonly (readonly [number, number, number])[] = [
    [from, 1, 0],
    [to, 1, 0],
    [to + radius * 0.5, 0.87, 0.5],
    [to + radius * 0.87, 0.5, 0.87],
  ];
  let previous: number[] | null = null;
  for (const [z, open, up] of rings) {
    const ring: number[] = [];
    for (let k = 0; k < sides; k++) {
      const turn = (k / sides) * 2 * Math.PI;
      const c = Math.cos(turn);
      const s = Math.sin(turn);
      ring.push(
        metal.add(place, [x + c * radius * open, y + s * radius * open, z], [c * open, s * open, up]),
      );
    }
    if (previous) metal.band(previous, ring);
    previous = ring;
  }
  const tip = metal.add(place, [x, y, to + radius], [0, 0, 1]);
  if (previous) {
    for (let k = 0; k < sides; k++) {
      metal.indices.push(previous[k], previous[(k + 1) % sides], tip);
    }
  }
}

/** Una caja de cantos redondos: el broche. */
function roundedBox(
  metal: Metal,
  place: Place,
  half: Vec3,
  z: number,
  round: number,
  cuts = 6,
): void {
  const clamp = (value: number, limit: number) => Math.min(Math.max(value, -limit), limit);
  // Las seis caras de un cubo: qué eje mira hacia fuera y con qué signo.
  for (let axis = 0; axis < 3; axis++) {
    for (const sign of [-1, 1]) {
      const grid: number[][] = [];
      for (let i = 0; i <= cuts; i++) {
        const row: number[] = [];
        for (let j = 0; j <= cuts; j++) {
          const cube = [0, 0, 0];
          cube[axis] = sign;
          cube[(axis + 1) % 3] = (i / cuts) * 2 - 1;
          cube[(axis + 2) % 3] = (j / cuts) * 2 - 1;
          const on: Vec3 = [cube[0] * half[0], cube[1] * half[1], cube[2] * half[2]];
          // El punto más cercano de la caja de dentro; de ahí sale el canto.
          const inner: Vec3 = [
            clamp(on[0], half[0] - round),
            clamp(on[1], half[1] - round),
            clamp(on[2], half[2] - round),
          ];
          const out = normalize([on[0] - inner[0], on[1] - inner[1], on[2] - inner[2]]);
          row.push(
            metal.add(
              place,
              [
                inner[0] + out[0] * round,
                inner[1] + out[1] * round,
                inner[2] + out[2] * round + z,
              ],
              out,
            ),
          );
        }
        grid.push(row);
      }
      for (let i = 0; i < cuts; i++) {
        for (let j = 0; j < cuts; j++) {
          metal.quad(grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]);
        }
      }
    }
  }
}

/** El contorno de una ovalada. */
function ovalOutline(a: number, b: number): Point[] {
  return Array.from({ length: FACETS }, (_, i) => {
    const turn = (i / FACETS) * 2 * Math.PI;
    return [a * Math.cos(turn), b * Math.sin(turn)] as const;
  });
}

/** El contorno de una hoja: dos arcos que se juntan en punta. */
function leafOutline(a: number, b: number): Point[] {
  return Array.from({ length: FACETS }, (_, i) => {
    const turn = (i / FACETS) * 2 * Math.PI;
    const sin = Math.sin(turn);
    return [a * Math.cos(turn), b * sin * Math.abs(sin)] as const;
  });
}

function scaled(outline: readonly Point[], factor: number): Point[] {
  return outline.map(([x, y]) => [x * factor, y * factor] as const);
}

/** Las piedras: cada cara suelta, con su propia orientación. */
class Gems {
  readonly data: number[] = [];
  readonly sparkles: Sparkle[] = [];
  count = 0;
}

/**
 * Una piedra tallada sobre su contorno: la mesa, la corona en tres vueltas de
 * caras (estrellas, cometas y las del filo) y, por debajo, la culata en punta.
 * `z` es la altura del filo sobre la banda.
 */
function gem(
  gems: Gems,
  place: Place,
  outline: readonly Point[],
  size: { a: number; b: number; z: number },
  tone: number,
): void {
  const depth = (size.a + size.b) / 2;
  const crown = depth * 0.33;
  const pavilion = depth * 0.72;
  const count = outline.length;
  const at = (ring: readonly Point[], i: number, z: number): Vec3 => {
    const [x, y] = ring[(i + count) % count];
    return [x, y, z];
  };
  const middle = scaled(outline, 0.8);
  const table = scaled(outline, 0.52);
  const girdle = (i: number) => at(outline, i, 0);
  const mid = (i: number) => at(middle, i, crown * 0.55);
  const top = (i: number) => at(table, i, crown);
  const culet: Vec3 = [0, 0, -pavilion];

  const [, axisX] = place([0, 0, 0], [1, 0, 0]);
  const [, axisZ] = place([0, 0, 0], [0, 0, 1]);

  const face = (a: Vec3, b: Vec3, c: Vec3): void => {
    const u: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v: Vec3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let normal = normalize([
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ]);
    // La cara mira siempre hacia fuera de la piedra.
    const out =
      normal[0] * (a[0] + b[0] + c[0]) +
      normal[1] * (a[1] + b[1] + c[1]) +
      normal[2] * (a[2] + b[2] + c[2] + pavilion * 0.3);
    if (out < 0) normal = [-normal[0], -normal[1], -normal[2]];
    for (const point of [a, b, c]) {
      const [p, n] = place([point[0], point[1], point[2] + size.z], normal);
      gems.data.push(
        p[0], p[1], p[2],
        n[0], n[1], n[2],
        // Dentro de la piedra, con el filo en un círculo de radio uno.
        point[0] / size.a, point[1] / size.b, point[2] / depth,
        axisX[0], axisX[1], axisX[2],
        axisZ[0], axisZ[1], axisZ[2],
        tone,
      );
      gems.count++;
    }
  };

  for (let i = 0; i < count; i += 2) {
    face([0, 0, crown], top(i), top(i + 2));
    face(top(i), top(i + 2), mid(i + 1));
    face(top(i), mid(i - 1), girdle(i));
    face(top(i), girdle(i), mid(i + 1));
    face(mid(i + 1), girdle(i), girdle(i + 1));
    face(mid(i + 1), girdle(i + 1), girdle(i + 2));
  }
  for (let i = 0; i < count; i++) face(girdle(i), girdle(i + 1), culet);

  const [position, normal] = place([0, 0, size.z + crown], [0, 0, 1]);
  gems.sparkles.push({ position, normal, size: (2 * depth) / (OVAL.a + OVAL.b) });
}

/** Una ovalada en su engaste: el aro que la abraza, el de abajo y cuatro uñas. */
function ovalStone(gems: Gems, metal: Metal, s: number, tone: number): void {
  const place = rigid(s, 0, 0);
  const outline = ovalOutline(OVAL.a, OVAL.b);
  gem(gems, place, outline, OVAL, tone);
  wire(metal, place, scaled(outline, 1.05), OVAL.z - 0.045, 0.04, true);
  wire(metal, place, scaled(outline, 0.6), OVAL.z - 0.24, 0.034, true);
  for (let k = 0; k < 4; k++) {
    const turn = Math.PI / 4 + (k * Math.PI) / 2;
    prong(
      metal,
      place,
      [OVAL.a * 1.06 * Math.cos(turn), OVAL.b * 1.06 * Math.sin(turn)],
      OVAL.z - 0.28,
      OVAL.z + 0.06,
      0.046,
    );
  }
}

/** Una hoja: la piedra en punta, su aro y una uña en cada punta. */
function leafStone(
  gems: Gems,
  metal: Metal,
  s: number,
  y: number,
  turn: number,
  tone: number,
): void {
  const place = rigid(s, y, turn);
  const outline = leafOutline(LEAF.a, LEAF.b);
  gem(gems, place, outline, LEAF, tone);
  wire(metal, place, scaled(outline, 1.1), LEAF.z - 0.03, 0.03, true);
  for (const side of [-1, 1]) {
    prong(metal, place, [side * LEAF.a * 1.08, 0], LEAF.z - 0.16, LEAF.z + 0.03, 0.038, 6);
  }
}

/**
 * El tramo entre dos piezas: el tallo en ese, una hoja por arriba y otra por
 * abajo, cada una con su rabito. `from` y `to` son los extremos del tallo.
 */
function vine(gems: Gems, metal: Metal, from: number, to: number, tones: readonly number[]): void {
  const along = (u: number): Point => [
    from + (to - from) * u,
    STEM.wave * Math.sin(2 * Math.PI * u),
  ];
  const cuts = 28;
  wire(
    metal,
    bent,
    Array.from({ length: cuts + 1 }, (_, i) => along(i / cuts)),
    STEM.z,
    STEM.radius,
    false,
  );

  // Dónde nace cada hoja, hacia qué lado y cuánto se abre respecto al tallo.
  const leaves: readonly (readonly [number, number, number])[] = [
    [0.3, 1, -0.4],
    [0.63, -1, 0.4],
  ];
  leaves.forEach(([u, side, turn], index) => {
    const [stemS, stemY] = along(u);
    const y = stemY + side * 0.33;
    leafStone(gems, metal, stemS, y, turn, tones[index]);
    // El rabito: de la punta que mira al tallo, al tallo.
    const tip: Point = [stemS + Math.cos(turn) * LEAF.a, y + Math.sin(turn) * LEAF.a];
    const root = along(u + 0.17);
    wire(metal, bent, [tip, [(tip[0] + root[0]) / 2, (tip[1] + root[1]) / 2], root], STEM.z, 0.045, false, 6);
  });
}

let cached: BraceletGeometry | null = null;

/**
 * El brazalete entero. Cada piedra lleva su turno (`GEM_TURNS`): quien pinta
 * reparte por turnos los colores del brazalete, así que el de un solo color
 * las pinta todas igual, el de dos los alterna y el de tres los va rotando.
 * Se calcula una vez y sirve para todos los colores.
 */
export function enredadera(): BraceletGeometry {
  if (cached) return cached;
  const metal = new Metal();
  const gems = new Gems();

  // El broche va en el sitio 0; las ovaladas, en los otros seis.
  roundedBox(metal, rigid(0, 0, 0), [CLASP.a, CLASP.b, CLASP.c], CLASP.z, 0.06);
  // La lengüeta del broche: un filo fino a lo ancho, que es por donde abre.
  wire(
    metal,
    rigid(0, 0, 0),
    [
      [CLASP.a * 0.45, -CLASP.b * 0.82],
      [CLASP.a * 0.45, CLASP.b * 0.82],
    ],
    CLASP.z + CLASP.c,
    0.022,
    false,
    6,
  );
  for (let node = 1; node < NODES; node++) ovalStone(gems, metal, node * STEP, node);

  // El tallo se mete debajo de cada pieza: mirando el aro de canto, si
  // acabara en el borde se vería un hueco entre el tallo y la piedra.
  const reach = (node: number) => (node % NODES === 0 ? CLASP.a - 0.1 : OVAL.a - 0.2);
  for (let node = 0; node < NODES; node++) {
    // Las dos hojas del tramo llevan turnos seguidos: nunca del mismo color
    // si el brazalete tiene más de uno.
    vine(gems, metal, node * STEP + reach(node), (node + 1) * STEP - reach(node + 1), [
      node + 1,
      node,
    ]);
  }

  cached = {
    metal: { vertices: new Float32Array(metal.data), indices: new Uint32Array(metal.indices) },
    gems: { vertices: new Float32Array(gems.data), count: gems.count },
    sparkles: gems.sparkles,
  };
  return cached;
}
