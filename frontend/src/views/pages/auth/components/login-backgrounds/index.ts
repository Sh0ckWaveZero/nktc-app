import type { ReactElement } from 'react';

import Circuit from './circuit';
import Contour from './contour';
import DotWave from './dot-wave';
import FloorGrid from './floor-grid';
import GearMesh from './gear-mesh';
import LogoDotField from './logo-dot-field';
import SoftLight from './soft-light';
import Toolpath from './toolpath';

/** พื้นหลังที่วาดด้วยโค้ด key ตรงกับ id ใน `branding-backgrounds.ts` และใน backend */
export const LOGIN_BACKGROUNDS: Record<string, () => ReactElement> = {
  'brand-artwork': LogoDotField,
  toolpath: Toolpath,
  'gear-mesh': GearMesh,
  'dot-wave': DotWave,
  'soft-light': SoftLight,
  circuit: Circuit,
  'floor-grid': FloorGrid,
  contour: Contour,
};
