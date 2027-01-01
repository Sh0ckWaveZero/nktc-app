import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import VisitDetailImagesSection from '../components/VisitDetailImagesSection';

it('opens the selected photo only after clicking the main preview', () => {
  const onOpenImage = vi.fn();
  render(<VisitDetailImagesSection rowId='1' images={['first.jpg', 'second.jpg']} onOpenImage={onOpenImage} />);
  const second = screen.getByRole('button', { name: 'เลือกรูปบ้านที่ 2' });
  fireEvent.click(second);
  expect(second.getAttribute('aria-pressed')).toBe('true');
  expect(onOpenImage).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'ดูรูปบ้านที่ 2 แบบเต็มจอ' }));
  expect(onOpenImage).toHaveBeenCalledWith('second.jpg');
});
