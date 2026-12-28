import { describe, expect, it } from 'vitest';

import { createLogoDotMatrix, GEAR_CENTRE } from '../utils/logo-dot-matrix';

const points = (path: string) => [...path.matchAll(/M([\d.]+) ([\d.]+)h0/g)].map(([, x, y]) => [Number(x), Number(y)]);

describe('createLogoDotMatrix', () => {
  const matrix = createLogoDotMatrix();

  it('วางจุดเฉพาะในตัว N และเว้นช่องระหว่างเส้น', () => {
    const dots = matrix.rings.flatMap(points);
    const near = (x: number, y: number) => dots.some(([dx, dy]) => Math.hypot(dx - x, dy - y) < 0.8);

    expect(near(7, 20)).toBe(true);
    expect(near(20, 20)).toBe(true);
    expect(near(33, 25)).toBe(true);
    expect(near(14, 30)).toBe(false);
    expect(near(33, 8)).toBe(false);
  });

  it('สัญญาณเริ่มที่ปลายซ้ายล่างและจบที่ปลายขวาบน', () => {
    const [startX, startY] = points(matrix.signal[0].path)[0];
    const [endX, endY] = points(matrix.signal[matrix.signal.length - 1].path)[0];

    expect(startX).toBeLessThan(9);
    expect(startY).toBeGreaterThan(30);
    expect(endX).toBeGreaterThan(31);
    expect(endY).toBeLessThan(21);
    expect(matrix.signal.map(({ progress }) => progress)).toEqual(matrix.signal.map(({ progress }) => progress).toSorted((a, b) => a - b));
  });

  it('วาดเฟืองที่หมุนหนึ่งฟันแล้วทับทรงเดิม และไม่ชนตัว N', () => {
    const gear = points(matrix.gear);
    const letter = matrix.rings.flatMap(points);
    const { x: cx, y: cy } = GEAR_CENTRE;
    const [cos, sin] = [Math.cos(Math.PI / 3), Math.sin(Math.PI / 3)];

    expect(
      gear.every(([x, y]) => {
        const tx = cx + (x - cx) * cos - (y - cy) * sin;
        const ty = cy + (x - cx) * sin + (y - cy) * cos;
        return gear.some(([gx, gy]) => Math.hypot(gx - tx, gy - ty) < 0.03);
      }),
    ).toBe(true);
    expect(gear.every(([x, y]) => letter.every(([lx, ly]) => Math.hypot(lx - x, ly - y) > 1))).toBe(true);
  });
});
