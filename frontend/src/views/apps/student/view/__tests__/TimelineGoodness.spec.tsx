import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import useImageQuery from '@/hooks/useImageQuery';
import TimelineGoodness from '../TimelineGoodness';

vi.mock('@/hooks/useImageQuery', () => ({ default: vi.fn() }));

const openWindow = vi.fn(() => null);
const record = { id: 'goodness-1', goodnessDetail: 'เก็บขยะ', goodnessScore: 5, image: '/statics/goodness-1.webp' };

describe('TimelineGoodness image button', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'open', { configurable: true, writable: true, value: openWindow });
  });

  it('should open the image from a native button', () => {
    vi.mocked(useImageQuery).mockReturnValue({ isLoading: false, image: '/api/statics/goodness-1.webp', error: null });
    render(<TimelineGoodness info={[record]} user={{ role: 'Teacher' }} />);
    const imageButton = screen.getByRole('button', { name: 'เปิดรูปภาพบันทึกความดี' });

    fireEvent.click(imageButton);

    expect(openWindow).toHaveBeenCalledWith('/api/statics/goodness-1.webp', '_blank', 'noopener,noreferrer');
  });

  it('should not render the button when the record has no image', () => {
    vi.mocked(useImageQuery).mockReturnValue({ isLoading: false, image: null, error: null });
    render(<TimelineGoodness info={[record]} user={{ role: 'Teacher' }} />);

    expect(screen.getByText('ไม่มีรูปภาพ')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'เปิดรูปภาพบันทึกความดี' })).not.toBeInTheDocument();
  });
});
