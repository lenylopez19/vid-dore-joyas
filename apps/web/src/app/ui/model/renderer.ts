/**
 * PINTA EL BRAZALETE, con WebGL 2 y sin librerías.
 *
 * Este archivo y los dos de al lado pesan unos pocos kB y no viajan con la
 * página: `ui/model.ts` los pide cuando un modelo se va a ver.
 *
 * Hay un solo motor para toda la pantalla (`braceletStudio`). El navegador da
 * pocos lienzos 3D a la vez, y en la portada hay un brazalete en cada
 * destacado, en cada tarjeta del catálogo y en cada miniatura del pedido: el
 * motor pinta cada uno en su propio lienzo escondido y lo copia al lienzo
 * normal (2D) de quien lo pidió.
 *
 * La forma sale de `enredadera.ts` y es la misma para todos los colores; lo
 * que cambia de un brazalete a otro es el color de sus piedras.
 */
import {
  enredadera,
  GEM_STRIDE,
  GEM_TURNS,
  METAL_STRIDE,
  OUTER_RADIUS,
  type BraceletGeometry,
  type Vec3,
} from './enredadera';
import {
  GEM_FRAGMENT,
  GEM_VERTEX,
  GLOW_FRAGMENT,
  GLOW_VERTEX,
  LAMPS,
  METAL_FRAGMENT,
  METAL_VERTEX,
} from './shaders';

/** Un color en rojo, verde y azul, de 0 a 1. */
export type Rgb = readonly [number, number, number];

/**
 * Cómo se mira el brazalete. `turning` es el modelo que gira, visto un poco
 * desde arriba, con su sombra. `worn` es el brazalete «puesto»: de canto,
 * con el aro de arriba abajo y solo la mitad de delante, como se ve alrededor
 * de una muñeca. De esa pose solo se saca una imagen fija, la que abraza el
 * extremo del widget de pedido.
 */
export type Look = 'turning' | 'worn';

/** El motor que pinta: uno solo para todos los brazaletes de la pantalla. */
export interface BraceletStudio {
  /**
   * Pinta en `target`, que es un lienzo cuadrado, el brazalete con las piedras
   * de `gems` (un color, o dos o tres que se turnan) como está a los `seconds`
   * segundos de giro. A los 0 segundos es la pose de la imagen fija
   * (`scripts/build-model-posters.mjs`). Devuelve `false` si no pudo pintar.
   */
  paint(
    target: CanvasRenderingContext2D,
    gems: readonly Rgb[],
    seconds: number,
    look?: Look,
  ): boolean;
}

/** Cuánto abre la cámara de arriba abajo. Poco: de lejos, como un teleobjetivo. */
const FIELD = (26 * Math.PI) / 180;
/** El aro se mira un poco desde arriba, y algo ladeado. */
const TILT = 0.36;
const ROLL = -0.14;
/** Una vuelta cada 16 segundos: se ve girar sin marear. */
const TURN = (2 * Math.PI) / 16;
/**
 * Cómo arranca: con una ovalada al frente y el broche detrás. Es la pose de
 * la imagen fija, la que se ve en la tarjeta y en la miniatura antes de que
 * el modelo empiece a girar.
 */
const START = -4 * ((2 * Math.PI) / 7);
/**
 * A qué altura va el centro del aro: 0 es el centro del lienzo y 1 el borde de
 * arriba. Va algo subido para dejarle sitio a la sombra: el aro queda centrado
 * a un 40 % del alto, y quien coloca el modelo cuenta con eso.
 */
const LIFT = 0.2;
/** Qué parte del ancho ocupa el aro. */
const FIT = 0.86;
/**
 * El brazalete «puesto»: el aro de canto, girado un poco para que se vea la
 * curva; una ovalada al frente; y fuera todo lo que queda más atrás que
 * `cut` (en centímetros desde el centro del aro), que es lo que tapa lo que
 * lo lleva puesto.
 */
const WORN = { tilt: -0.46, spin: START, cut: 0 } as const;

/**
 * En qué puntos del giro destella una piedra, contados desde que pasa por
 * delante. Ahí se pone un foco: donde su mesa lo devuelve a quien mira.
 */
const FLASHES = [-0.66, -0.24, 0.16, 0.58];

type Matrix = Float32Array;

/** Las matrices van por columnas, como las quiere WebGL. */
function multiply(a: Matrix, b: Matrix): Matrix {
  const out = new Float32Array(16);
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) sum += a[k * 4 + row] * b[column * 4 + k];
      out[column * 4 + row] = sum;
    }
  }
  return out;
}

function rotation(axis: 'x' | 'y' | 'z', angle: number): Matrix {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  // prettier-ignore
  if (axis === 'x') return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
  // prettier-ignore
  if (axis === 'y') return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
  // prettier-ignore
  return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}

/** Desde dónde mira la cámara para que el aro ocupe `FIT` del ancho. */
const DISTANCE = OUTER_RADIUS / (FIT * Math.tan(FIELD / 2));

/** La cámara mira al centro desde `distance`, de frente, a un lienzo cuadrado. */
function camera(distance: number): Matrix {
  const f = 1 / Math.tan(FIELD / 2);
  const near = Math.max(distance - 8, 1);
  const far = distance + 8;
  // prettier-ignore
  const lens = new Float32Array([
    f, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) / (near - far), -1,
    0, 0, (2 * far * near) / (near - far), 0,
  ]);
  // prettier-ignore
  const back = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -distance, 1]);
  return multiply(lens, back);
}

/** Cómo queda el brazalete cuando lleva girado `spin`, con la inclinación `tilt`. */
function pose(spin: number, tilt: number): Matrix {
  return multiply(rotation('x', tilt), multiply(rotation('z', ROLL), rotation('y', spin)));
}

function turned(m: Matrix, [x, y, z]: Vec3): Vec3 {
  return [
    m[0] * x + m[4] * y + m[8] * z,
    m[1] * x + m[5] * y + m[9] * z,
    m[2] * x + m[6] * y + m[10] * z,
  ];
}

function program(gl: WebGL2RenderingContext, vertex: string, fragment: string): WebGLProgram {
  const made = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('WebGL: no hay shader');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(`WebGL: ${gl.getShaderInfoLog(shader) ?? 'shader'}`);
    }
    gl.attachShader(made, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(made);
  if (!gl.getProgramParameter(made, gl.LINK_STATUS)) {
    throw new Error(`WebGL: ${gl.getProgramInfoLog(made) ?? 'programa'}`);
  }
  return made;
}

/** Sube los vértices y dice de cuántos números es cada dato de un vértice. */
function mesh(
  gl: WebGL2RenderingContext,
  vertices: Float32Array,
  stride: number,
  sizes: readonly number[],
  usage: number = gl.STATIC_DRAW,
): { array: WebGLVertexArrayObject; buffer: WebGLBuffer } {
  const array = gl.createVertexArray();
  const buffer = gl.createBuffer();
  gl.bindVertexArray(array);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, usage);
  let offset = 0;
  sizes.forEach((size, location) => {
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride * 4, offset * 4);
    offset += size;
  });
  return { array, buffer };
}

/** Números por vértice de destello: dónde va, su esquina y su fuerza. */
const GLOW_STRIDE = 5;
/** El lienzo escondido crece de a tanto, para no rehacerlo por un píxel. */
const GROW = 128;
/** Más grande que esto no se pinta ningún modelo. */
const LARGEST = 2048;

/** Monta el motor. `null` si este navegador no puede: se queda la imagen fija. */
function create(): BraceletStudio | null {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = GROW * 2;
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
  });
  if (!gl) return null;

  let geometry: BraceletGeometry;
  let metalProgram: WebGLProgram;
  let gemProgram: WebGLProgram;
  let glowProgram: WebGLProgram;
  try {
    geometry = enredadera();
    metalProgram = program(gl, METAL_VERTEX, METAL_FRAGMENT);
    gemProgram = program(gl, GEM_VERTEX, GEM_FRAGMENT);
    glowProgram = program(gl, GLOW_VERTEX, GLOW_FRAGMENT);
  } catch (error) {
    console.warn(error);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }

  // Si el sistema le quita la tarjeta gráfica a la página, cada modelo se
  // queda en el último cuadro que pintó.
  let lost = false;
  canvas.addEventListener('webglcontextlost', () => (lost = true));

  const metal = mesh(gl, geometry.metal.vertices, METAL_STRIDE, [3, 3]);
  const metalIndices = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, metalIndices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geometry.metal.indices, gl.STATIC_DRAW);
  const stones = mesh(gl, geometry.gems.vertices, GEM_STRIDE, [3, 3, 3, 3, 3, 1]);

  // Dos triángulos por destello, y dos más para la sombra.
  const glowData = new Float32Array((geometry.sparkles.length + 1) * 6 * GLOW_STRIDE);
  const glow = mesh(gl, glowData, GLOW_STRIDE, [2, 2, 1], gl.DYNAMIC_DRAW);
  gl.bindVertexArray(null);

  // Dos tonos: un brazalete de un solo color pinta los dos igual.
  // El color de cada turno de piedra: los del brazalete, repartidos por turnos.
  const tints = new Float32Array(GEM_TURNS * 3);
  const lens = camera(DISTANCE);
  const eye: Vec3 = [0, 0, DISTANCE];

  // Los focos de los destellos: el reflejo de quien mira en la mesa de una
  // piedra, en cada punto del giro donde tiene que destellar.
  const lamps = new Float32Array(LAMPS * 3);
  FLASHES.slice(0, LAMPS).forEach((spin, index) => {
    const [x, y, z] = turned(pose(spin, TILT), [0, 0, 1]);
    lamps.set([2 * z * x, 2 * z * y, 2 * z * z - 1], index * 3);
  });

  // Dónde vive cada dato de los programas: se pregunta una sola vez.
  const places = new Map<string, WebGLUniformLocation | null>();
  const place = (owner: WebGLProgram, name: string): WebGLUniformLocation | null => {
    const key = `${owner === metalProgram ? 'metal' : owner === gemProgram ? 'gem' : 'glow'}.${name}`;
    if (!places.has(key)) places.set(key, gl.getUniformLocation(owner, name));
    return places.get(key) ?? null;
  };

  /** Escribe un cuadrado (dos triángulos) en la lista de destellos. */
  const square = (
    slot: number,
    x: number,
    y: number,
    halfX: number,
    halfY: number,
    power: number,
  ): void => {
    const corners = [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1];
    for (let i = 0; i < 6; i++) {
      const cx = corners[i * 2];
      const cy = corners[i * 2 + 1];
      glowData.set([x + cx * halfX, y + cy * halfY, cx, cy, power], (slot * 6 + i) * GLOW_STRIDE);
    }
  };

  return {
    paint(target, gems, seconds, look = 'turning') {
      const size = Math.min(target.canvas.width, target.canvas.height, LARGEST);
      if (lost || size < 1) return false;
      // El lienzo escondido es tan grande como el mayor de los modelos; los
      // más chicos se pintan en una esquina.
      if (canvas.width < size) canvas.width = canvas.height = Math.ceil(size / GROW) * GROW;

      for (let turn = 0; turn < GEM_TURNS; turn++) {
        tints.set(gems[turn % (gems.length || 1)] ?? [1, 1, 1], turn * 3);
      }

      gl.viewport(0, 0, size, size);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, size, size);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // Gira sobre su eje y se mece apenas, para que la luz no pase siempre
      // igual. Puesto, va de canto: el eje del aro, acostado.
      const worn = look === 'worn';
      const sway = Math.sin(seconds * 0.5) * 0.05;
      const model = worn
        ? multiply(
            rotation('y', WORN.tilt),
            multiply(rotation('z', Math.PI / 2), rotation('y', WORN.spin)),
          )
        : pose(START + seconds * TURN, TILT + sway);
      const lift = worn ? 0 : LIFT;
      const cut = worn ? WORN.cut : -LARGEST;

      // Los destellos: una piedra destella cuando su mesa hace de espejo
      // entre un foco y quien mira. El primer cuadrado es la sombra.
      let squares = 0;
      square(squares++, 0, lift - FIT * 0.86, FIT * 0.98, FIT * 0.2, worn ? 0 : 0.2);
      for (const sparkle of geometry.sparkles) {
        const normal = turned(model, sparkle.normal);
        const at = turned(model, sparkle.position);
        if (at[2] < cut) continue;
        const toEye: Vec3 = [eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]];
        const length = Math.hypot(toEye[0], toEye[1], toEye[2]);
        const facing = (normal[0] * toEye[0] + normal[1] * toEye[1] + normal[2] * toEye[2]) / length;
        if (facing < 0.2) continue;
        const mirror: Vec3 = [
          2 * facing * normal[0] - toEye[0] / length,
          2 * facing * normal[1] - toEye[1] / length,
          2 * facing * normal[2] - toEye[2] / length,
        ];
        let power = 0;
        for (let lamp = 0; lamp < lamps.length; lamp += 3) {
          const aim =
            mirror[0] * lamps[lamp] + mirror[1] * lamps[lamp + 1] + mirror[2] * lamps[lamp + 2];
          if (aim > 0) power += aim ** 60;
        }
        power = Math.min(power, 1) * sparkle.size;
        if (power < 0.03) continue;
        const w = lens[3] * at[0] + lens[7] * at[1] + lens[11] * at[2] + lens[15];
        const x = (lens[0] * at[0] + lens[4] * at[1] + lens[8] * at[2] + lens[12]) / w;
        const y = (lens[1] * at[0] + lens[5] * at[1] + lens[9] * at[2] + lens[13]) / w + lift;
        const reach = FIT * (0.13 + 0.2 * power);
        square(squares++, x, y, reach, reach, power);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, glow.buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, glowData, 0, squares * 6 * GLOW_STRIDE);

      // La sombra, debajo de todo.
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(glowProgram);
      gl.bindVertexArray(glow.array);
      gl.uniform1f(place(glowProgram, 'uShade'), 1);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // El brazalete.
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      for (const piece of [metalProgram, gemProgram]) {
        gl.useProgram(piece);
        gl.uniformMatrix4fv(place(piece, 'uModel'), false, model);
        gl.uniformMatrix4fv(place(piece, 'uCamera'), false, lens);
        gl.uniform1f(place(piece, 'uLift'), lift);
        gl.uniform1f(place(piece, 'uCut'), cut);
        gl.uniform3f(place(piece, 'uEye'), eye[0], eye[1], eye[2]);
        gl.uniform3fv(place(piece, 'uLamps'), lamps);
      }
      gl.useProgram(metalProgram);
      gl.bindVertexArray(metal.array);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, metalIndices);
      gl.drawElements(gl.TRIANGLES, geometry.metal.indices.length, gl.UNSIGNED_INT, 0);
      gl.useProgram(gemProgram);
      gl.uniform3fv(place(gemProgram, 'uGem'), tints);
      gl.bindVertexArray(stones.array);
      gl.drawArrays(gl.TRIANGLES, 0, geometry.gems.count);

      // Los destellos, encima.
      if (squares > 1) {
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.useProgram(glowProgram);
        gl.bindVertexArray(glow.array);
        gl.uniform1f(place(glowProgram, 'uShade'), 0);
        gl.drawArrays(gl.TRIANGLES, 6, (squares - 1) * 6);
      }
      gl.bindVertexArray(null);

      // Del lienzo escondido al de quien lo pidió. WebGL cuenta las filas
      // desde abajo: lo pintado está en la esquina de abajo a la izquierda.
      target.clearRect(0, 0, target.canvas.width, target.canvas.height);
      target.drawImage(canvas, 0, canvas.height - size, size, size, 0, 0, size, size);
      return !lost;
    },
  };
}

let shared: BraceletStudio | null | undefined;

/** El motor de la pantalla; se monta la primera vez que alguien lo pide. */
export function braceletStudio(): BraceletStudio | null {
  if (shared === undefined) shared = create();
  return shared;
}
