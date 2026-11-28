import { describe, expect, it } from 'vitest';
import { enredadera, GEM_STRIDE, GEM_TURNS, METAL_STRIDE, OUTER_RADIUS } from './enredadera';

const { metal, gems, sparkles } = enredadera();

describe('Modelo 3D del brazalete Enredadera', () => {
  it('el oro son triángulos enteros, con todos sus vértices', () => {
    const vertices = metal.vertices.length / METAL_STRIDE;
    expect(Number.isInteger(vertices)).toBe(true);
    expect(metal.indices.length % 3).toBe(0);
    expect(metal.vertices.every(Number.isFinite)).toBe(true);
    expect(Math.max(...metal.indices)).toBeLessThan(vertices);
  });

  it('lleva seis ovaladas y dos hojas en cada uno de los siete tramos', () => {
    expect(sparkles.length).toBe(6 + 7 * 2);
    expect(sparkles.filter((sparkle) => sparkle.size === 1).length).toBe(6);
  });

  it('cada cara de una piedra es un triángulo con su orientación y su turno', () => {
    expect(gems.vertices.length).toBe(gems.count * GEM_STRIDE);
    expect(gems.count % 3).toBe(0);
    expect(gems.vertices.every(Number.isFinite)).toBe(true);
    const tones = new Set<number>();
    for (let vertex = 0; vertex < gems.count; vertex++) {
      const at = vertex * GEM_STRIDE;
      const normal = Math.hypot(gems.vertices[at + 3], gems.vertices[at + 4], gems.vertices[at + 5]);
      expect(normal).toBeCloseTo(1, 4);
      tones.add(gems.vertices[at + 15]);
    }
    // Un turno por piedra: con ellos el Navidad alterna rojo y verde, y los
    // de tres colores los van rotando.
    expect([...tones].sort()).toEqual(Array.from({ length: GEM_TURNS }, (_, turn) => turn));
  });

  it('todo cabe dentro del radio con que la cámara lo encuadra', () => {
    const reach = (data: Float32Array, stride: number) => {
      let far = 0;
      for (let at = 0; at < data.length; at += stride) {
        far = Math.max(far, Math.hypot(data[at], data[at + 2]));
      }
      return far;
    };
    expect(reach(metal.vertices, METAL_STRIDE)).toBeLessThanOrEqual(OUTER_RADIUS);
    expect(reach(gems.vertices, GEM_STRIDE)).toBeLessThanOrEqual(OUTER_RADIUS);
  });

  it('se calcula una sola vez y sirve para todos los colores', () => {
    expect(enredadera()).toBe(enredadera());
  });
});
