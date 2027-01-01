import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import StatusCell from '../StatusCell';

describe('StatusCell', () => {
  const draw = (status?: string | null) => render(<StatusCell status={status} />).container.innerHTML;

  it('draws every stored spelling of a status the same way', () => {
    const open = draw('active');
    expect(open).toContain('เปิดใช้งาน');
    for (const status of ['Active', 'true', '', null, undefined]) expect(draw(status)).toBe(open);

    const closed = draw('inactive');
    expect(closed).toContain('ปิดใช้งาน');
    expect(closed).not.toContain('เปิดใช้งาน');
    for (const status of ['Inactive', 'false']) expect(draw(status)).toBe(closed);
  });
});
