/**
 * CÓMO SE PINTA EL BRAZALETE (GLSL, para WebGL 2).
 *
 * Tres dibujos: el oro, las piedras y los destellos.
 *
 * No hay fotos de entorno que bajar: el «estudio» que se refleja en el oro y
 * en las piedras está escrito aquí (`studio`), con una mesa clara debajo,
 * cajas de luz alrededor y unos focos pequeños, que son los que hacen saltar
 * los brillos al girar. El oro es un espejo teñido de dorado. Las piedras se
 * pintan siguiendo la luz por dentro: entra por la corona, rebota en las
 * caras de la culata y sale de nuevo, teñida del color de la piedra y con un
 * punto de arcoíris en los bordes.
 *
 * Los colores de este archivo no son de la interfaz: son la luz de la escena
 * y el oro del brazalete, igual que los de una foto.
 */
import { GEM_TURNS } from './enredadera';

/**
 * Cuántos focos pequeños hay en el estudio. Dónde van lo decide quien pinta
 * (`renderer.ts`): justo donde las piedras, al girar, los devuelven a quien
 * mira, y por eso son también los que encienden los destellos.
 */
export const LAMPS = 4;

const COMMON = `#version 300 es
precision highp float;

const float PI = 3.14159265;

uniform vec3 uLamps[${LAMPS}];

// Una luz redonda en el cielo del estudio: dónde está, cuánto abre y cuánto
// se difumina su borde.
float lamp(vec3 d, vec3 at, float size, float soft) {
  float edge = cos(size);
  return smoothstep(edge - soft - 0.002, edge + 0.004, dot(d, at));
}

// Lo que se ve mirando hacia d desde el brazalete.
vec3 studio(vec3 d, float soft) {
  // Arriba, el fondo del estudio en penumbra; abajo, la mesa clara.
  vec3 c = mix(vec3(0.7, 0.64, 0.56), vec3(0.16, 0.13, 0.1), smoothstep(-0.25, 0.3, d.y));
  // Justo debajo, la sombra del propio brazalete sobre la mesa.
  c *= 1.0 - 0.72 * smoothstep(-0.45, -1.0, d.y);
  // Las cajas de luz: la principal, la de relleno (más fría) y la de atrás.
  c += vec3(3.8, 3.6, 3.3) * lamp(d, normalize(vec3(-0.55, 0.62, 0.56)), 0.46, soft);
  c += vec3(2.4, 2.5, 2.8) * lamp(d, normalize(vec3(0.82, 0.3, 0.48)), 0.26, soft);
  c += vec3(3.2, 3.0, 2.8) * lamp(d, normalize(vec3(0.25, 0.5, -0.83)), 0.36, soft);
  // Una tira oscura a media altura: sin algo negro que reflejar, el oro no
  // parece metal.
  c *= 1.0 - 0.55 * smoothstep(0.1, 0.0, abs(d.y - 0.08)) * smoothstep(-0.2, 0.6, d.x);
  // Un foco arriba, para el canto de los tallos, y los que hacen destellar.
  c += vec3(11.0) * lamp(d, normalize(vec3(0.12, 0.93, 0.34)), 0.05, soft * 0.3);
  for (int i = 0; i < ${LAMPS}; i++) c += vec3(12.0) * lamp(d, uLamps[i], 0.06, soft * 0.3);
  return c;
}

// De luz a color de pantalla: comprime los brillos sin quemarlos.
vec3 film(vec3 c) {
  c *= 0.82;
  c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}
`;

const PLACE = `
uniform mat4 uModel;
uniform mat4 uCamera;
uniform float uLift;

vec4 onScreen(vec3 world) {
  vec4 at = uCamera * vec4(world, 1.0);
  // El brazalete va por encima del centro: abajo está el widget de pedido.
  at.y += uLift * at.w;
  return at;
}
`;

export const METAL_VERTEX = `#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
${PLACE}
out vec3 vPosition;
out vec3 vNormal;

void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vPosition = world.xyz;
  vNormal = mat3(uModel) * aNormal;
  gl_Position = onScreen(world.xyz);
}
`;

export const METAL_FRAGMENT = `${COMMON}
in vec3 vPosition;
in vec3 vNormal;
uniform vec3 uEye;
uniform float uCut;
out vec4 color;

void main() {
  // Lo que queda detrás del corte no se pinta: la mitad del aro que se
  // esconde cuando el brazalete va «puesto».
  if (vPosition.z < uCut) discard;
  vec3 view = normalize(vPosition - uEye);
  vec3 normal = normalize(vNormal);
  if (dot(normal, view) > 0.0) normal = -normal;
  float facing = max(dot(normal, -view), 0.0);
  // Oro de 18 quilates: refleja casi todo el rojo, bastante verde y poco azul.
  vec3 gold = vec3(1.0, 0.66, 0.22);
  vec3 mirror = gold + (1.0 - gold) * pow(1.0 - facing, 5.0);
  color = vec4(film(mirror * studio(reflect(view, normal), 0.1)), 1.0);
}
`;

export const GEM_VERTEX = `#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aInside;
layout(location = 3) in vec3 aAxisX;
layout(location = 4) in vec3 aAxisZ;
layout(location = 5) in float aTone;
${PLACE}
out vec3 vPosition;
out vec3 vInside;
flat out vec3 vNormal;
flat out vec3 vAxisX;
flat out vec3 vAxisZ;
flat out float vTone;

void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vPosition = world.xyz;
  vInside = aInside;
  vNormal = mat3(uModel) * aNormal;
  vAxisX = mat3(uModel) * aAxisX;
  vAxisZ = mat3(uModel) * aAxisZ;
  vTone = aTone;
  gl_Position = onScreen(world.xyz);
}
`;

export const GEM_FRAGMENT = `${COMMON}
in vec3 vPosition;
in vec3 vInside;
flat in vec3 vNormal;
flat in vec3 vAxisX;
flat in vec3 vAxisZ;
flat in float vTone;
uniform vec3 uEye;
uniform float uCut;
uniform vec3 uGem[${GEM_TURNS}];
out vec4 color;

// La circonia dobla la luz casi como el diamante.
const float BEND = 2.15;
// La culata, por dentro: una pirámide de ocho caras con la punta hacia abajo.
const float DEPTH = 0.72;

vec3 pavilion(int k) {
  float turn = (float(k) + 0.5) * PI / 4.0;
  return normalize(vec3(cos(turn) * DEPTH, sin(turn) * DEPTH, -1.0));
}

void main() {
  if (vPosition.z < uCut) discard;
  vec3 view = normalize(vPosition - uEye);
  vec3 normal = normalize(vNormal);
  if (dot(normal, view) > 0.0) normal = -normal;
  vec3 tint = uGem[int(vTone + 0.5)];

  // La piedra tiene sus propios ejes: a lo largo, a lo ancho y hacia fuera.
  vec3 axisX = normalize(vAxisX);
  vec3 axisZ = normalize(vAxisZ);
  mat3 toWorld = mat3(axisX, cross(axisZ, axisX), axisZ);
  vec3 v = view * toWorld;
  vec3 n = normal * toWorld;

  float facing = max(dot(normal, -view), 0.0);
  float shine = 0.1 + 0.9 * pow(1.0 - facing, 5.0);
  vec3 surface = studio(reflect(view, normal), 0.02);

  vec3 d = refract(v, n, 1.0 / BEND);
  vec3 body;

  if (n.z < 0.05) {
    // Vista por detrás, por dentro del aro: se ve a través de la culata.
    body = studio(toWorld * d, 0.25) * pow(tint, vec3(1.3)) * 0.9;
  } else {
    // La luz entra por la corona y rebota en la culata hasta volver a subir.
    vec3 at = vInside;
    float path = 0.0;
    for (int bounce = 0; bounce < 3; bounce++) {
      if (d.z >= 0.0) break;
      float reach = 4.0;
      vec3 wall = vec3(0.0, 0.0, -1.0);
      for (int k = 0; k < 8; k++) {
        vec3 face = pavilion(k);
        float toward = dot(face, d);
        if (toward > 0.0001) {
          float t = -dot(face, at - vec3(0.0, 0.0, -DEPTH)) / toward;
          if (t > 0.001 && t < reach) {
            reach = t;
            wall = face;
          }
        }
      }
      at += d * reach;
      path += reach;
      d = reflect(d, wall);
    }
    // La que no volvió a subir se escapa por abajo: esa cara queda oscura.
    float kept = d.z < 0.0 ? 0.25 : 1.0;
    d.z = abs(d.z);

    // Por dónde sale: por la mesa, o por una de las ocho caras de la corona.
    vec2 exit = at.xy + d.xy * (-at.z / max(d.z, 0.08));
    vec3 lid = vec3(0.0, 0.0, 1.0);
    if (length(exit) > 0.52) {
      float turn = (floor(atan(exit.y, exit.x) / (PI / 4.0)) + 0.5) * (PI / 4.0);
      lid = normalize(vec3(cos(turn) * 0.69, sin(turn) * 0.69, 1.0));
    }

    // Cada color sale doblado un poco distinto: de ahí el arcoíris del borde.
    vec3 light = vec3(0.0);
    for (int i = 0; i < 3; i++) {
      vec3 leave = refract(d, -lid, BEND + (float(i) - 1.0) * 0.06);
      float dim = 1.0;
      if (dot(leave, leave) < 0.5) {
        leave = normalize(d + lid * 0.6);
        dim = 0.55;
      }
      light[i] = studio(toWorld * leave, 0.03)[i] * dim;
    }
    body = light * kept * pow(tint, vec3(0.75 + path * 0.5)) * 1.6 + tint * 0.04;
  }

  color = vec4(film(mix(body, surface, shine)), 1.0);
}
`;

export const GLOW_VERTEX = `#version 300 es
layout(location = 0) in vec2 aAt;
layout(location = 1) in vec2 aCorner;
layout(location = 2) in float aPower;
out vec2 vCorner;
out float vPower;

void main() {
  vCorner = aCorner;
  vPower = aPower;
  gl_Position = vec4(aAt, 0.0, 1.0);
}
`;

export const GLOW_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vCorner;
in float vPower;
// 1: la sombra de debajo. 0: un destello.
uniform float uShade;
out vec4 color;

void main() {
  float far = dot(vCorner, vCorner);
  if (uShade > 0.5) {
    color = vec4(0.0, 0.0, 0.0, exp(-far * 3.2) * vPower * (1.0 - smoothstep(0.6, 1.0, far)));
    return;
  }
  // Una estrella de cuatro puntas, con otras cuatro más cortas en diagonal.
  vec2 p = abs(vCorner);
  vec2 q = abs(vec2(vCorner.x + vCorner.y, vCorner.x - vCorner.y)) * 0.7071;
  float core = exp(-far * 24.0) * 1.3;
  float rays = exp(-p.y * 32.0 - p.x * 3.0) + exp(-p.x * 32.0 - p.y * 3.0);
  float short_ = (exp(-q.y * 38.0 - q.x * 7.0) + exp(-q.x * 38.0 - q.y * 7.0)) * 0.3;
  float glow = (core + rays + short_) * vPower * (1.0 - smoothstep(0.7, 1.0, max(p.x, p.y)));
  // Luz blanca que tapa lo de debajo en la medida en que brilla: así se ve
  // igual sobre fondo claro que oscuro, y en cualquier navegador.
  glow = min(glow, 1.0);
  color = vec4(vec3(1.0, 0.97, 0.91) * glow, glow);
}
`;
