type Point = readonly [x: number, y: number];

export interface SignalStep {
  /** จุดที่ติดพร้อมกันในจังหวะนี้ เป็น path ของ SVG */
  path: string;
  /** ตำแหน่งบนเส้น N ตั้งแต่ 0 (ปลายซ้ายล่าง) ถึง 1 (ปลายขวาบน) */
  progress: number;
}

export interface LogoDotMatrix {
  /** จุดของตัว N แยกตามขนาด เรียงจากขอบเข้าหากลางเส้น */
  rings: string[];
  signal: SignalStep[];
  /** จุดของเฟือง เรียงเป็นวงรอบ `GEAR_CENTRE` จึงหมุนได้โดยทรงไม่เพี้ยน */
  gear: string;
}

/** ระยะห่างระหว่างจุด ในหน่วยของโลโก้ (viewBox 0 0 40 40) */
export const DOT_PITCH = 0.8;

const SIZE = 40;
const RING_COUNT = 3;
const SIGNAL_STEPS = 48;
/** ครึ่งหนึ่งของความหนาเส้นในโลโก้ */
const HALF_STROKE = 3.75;
/** ครึ่งความกว้างของแถวกลางที่สัญญาณวิ่งผ่าน */
const SIGNAL_HALF_WIDTH = 1.2;

/** ตำแหน่งเฟืองในโลโก้ */
export const GEAR_CENTRE = { x: 33, y: 7.7 } as const;
const GEAR_TEETH = 6;
/** จำนวนจุดต่อวงหารด้วย 6 ลงตัว ทุกฟันจึงหน้าตาเหมือนกัน */
const GEAR_RINGS = [
  { radius: 2.5, count: 18 },
  { radius: 3.3, count: 24 },
  { radius: 4.1, count: 30 },
];
/** จุดของฟันหนึ่งซี่ มุมเป็นองศาจากกลางฟัน */
const GEAR_TOOTH = [
  { radius: 4.9, angles: [-10, 0, 10] },
];

const line = (from: Point, to: Point, t: number): Point => [
  from[0] + (to[0] - from[0]) * t,
  from[1] + (to[1] - from[1]) * t,
];

const cubic = (a: Point, b: Point, c: Point, d: Point, t: number): Point => {
  const abc = line(line(a, b, t), line(b, c, t), t);
  const bcd = line(line(b, c, t), line(c, d, t), t);
  return line(abc, bcd, t);
};

/** เส้นกลางของตัว N เดียวกับในโลโก้ แตกเป็นจุดถี่ ๆ */
const sampleCentreLine = (): Point[] => {
  const segments: ((t: number) => Point)[] = [
    (t) => line([7, 33], [7, 9], t),
    (t) => cubic([7, 9], [7, 6.8], [9.8, 6], [11.1, 7.8], t),
    (t) => line([11.1, 7.8], [28.9, 32.2], t),
    (t) => cubic([28.9, 32.2], [30.2, 34], [33, 33.2], [33, 31], t),
    (t) => line([33, 31], [33, 19], t),
  ];
  return segments.flatMap((at) => Array.from({ length: 80 }, (_, index) => at(index / 79)));
};

/** จุดเดียวใน path คือเส้นยาวศูนย์ที่ปลายมน ทำให้หลายร้อยจุดใช้ element เดียวได้ */
const dot = (x: number, y: number): string => `M${x.toFixed(1)} ${y.toFixed(1)}h0`;

const gearDot = (radius: number, degrees: number): string => {
  const angle = (degrees * Math.PI) / 180;
  return `M${(GEAR_CENTRE.x + radius * Math.cos(angle)).toFixed(2)} ${(GEAR_CENTRE.y + radius * Math.sin(angle)).toFixed(2)}h0`;
};

const createGear = (): string => {
  const rings = GEAR_RINGS.flatMap(({ radius, count }) =>
    Array.from({ length: count }, (_, index) => gearDot(radius, 90 + (index * 360) / count)),
  );
  const teeth = Array.from({ length: GEAR_TEETH }, (_, index) => 90 + (index * 360) / GEAR_TEETH).flatMap((middle) =>
    GEAR_TOOTH.flatMap(({ radius, angles }) => angles.map((angle) => gearDot(radius, middle + angle))),
  );
  return [...rings, ...teeth].join('');
};

export const createLogoDotMatrix = (): LogoDotMatrix => {
  const samples = sampleCentreLine();
  const lengths = [0];
  for (let i = 1; i < samples.length; i += 1) {
    lengths.push(lengths[i - 1] + Math.hypot(samples[i][0] - samples[i - 1][0], samples[i][1] - samples[i - 1][1]));
  }
  const total = lengths[lengths.length - 1];
  const rings = Array.from({ length: RING_COUNT }, () => '');
  const steps = Array.from({ length: SIGNAL_STEPS }, () => '');
  const count = Math.round(SIZE / DOT_PITCH);

  for (let row = 0; row < count; row += 1) {
    for (let column = 0; column < count; column += 1) {
      const x = (column + 0.5) * DOT_PITCH;
      const y = (row + 0.5) * DOT_PITCH;
      let nearest = 0;
      let distance = Infinity;
      samples.forEach(([sx, sy], index) => {
        const next = Math.hypot(sx - x, sy - y);
        if (next < distance) {
          distance = next;
          nearest = index;
        }
      });
      if (distance <= HALF_STROKE) {
        const ring = Math.min(RING_COUNT - 1, Math.floor((1 - distance / HALF_STROKE) * RING_COUNT));
        rings[ring] += dot(x, y);
      }
      if (distance <= SIGNAL_HALF_WIDTH) {
        const step = Math.min(SIGNAL_STEPS - 1, Math.floor((lengths[nearest] / total) * SIGNAL_STEPS));
        steps[step] += dot(x, y);
      }
    }
  }

  return {
    rings,
    signal: steps.flatMap((path, index) => (path ? [{ path, progress: index / (SIGNAL_STEPS - 1) }] : [])),
    gear: createGear(),
  };
};
