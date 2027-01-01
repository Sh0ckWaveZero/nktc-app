import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import VisitImageFields from '../components/VisitImageFields';

it('selects a photo and falls back to the remaining photo after removal', () => {
  const props = { resizingSlots: new Set<number>(), isSaving: false, onAddImage: vi.fn(), onRemoveImage: vi.fn() };
  const { rerender } = render(<VisitImageFields {...props} images={['a.jpg', 'b.jpg', '']} />);
  const preview = () => screen.getByRole('button', { name: 'ขยายรูปบ้าน' }).querySelector('img')?.getAttribute('src');
  fireEvent.click(screen.getByRole('button', { name: 'เลือกรูปบ้านที่ 2' }));
  expect(preview()).toBe('b.jpg');
  fireEvent.click(screen.getByRole('button', { name: 'ลบรูปบ้านที่ 2' }));
  expect(props.onRemoveImage).toHaveBeenCalledWith(1);
  rerender(<VisitImageFields {...props} images={['a.jpg', '', '']} />);
  expect(preview()).toBe('a.jpg');
});
