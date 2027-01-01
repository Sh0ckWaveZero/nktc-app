import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildAbilityFor } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import useImageQuery from '@/hooks/useImageQuery';
import type { StudentGoodnessRecord } from '@/types/apps/studentTypes';
import TimelineGoodness from '../TimelineGoodness';

vi.mock('@/hooks/useImageQuery', () => ({ default: vi.fn() }));

const openWindow = vi.fn(() => null);
const onDeleted = vi.fn(() => null);
const record: StudentGoodnessRecord = {
  id: 'goodness-1',
  goodnessDetail: 'เก็บขยะ',
  goodnessScore: 5,
  goodDate: null,
  image: '/statics/goodness-1.webp',
};
const recordWithoutImage: StudentGoodnessRecord = { ...record, image: null };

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

  it('should show the no-image text for a record without an image even when the hook returns the stock avatar', () => {
    vi.mocked(useImageQuery).mockReturnValue({ isLoading: false, image: '/images/avatars/1.png', error: null });
    render(<TimelineGoodness info={[{ ...record, image: null }]} user={{ role: 'Teacher' }} />);

    expect(screen.getByText('ไม่มีรูปภาพ')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'เปิดรูปภาพบันทึกความดี' })).not.toBeInTheDocument();
    expect(screen.queryByRole('img', { name: '/images/avatars/1.png' })).not.toBeInTheDocument();
  });

  it('should render only the timeline without the card title in embedded mode', () => {
    vi.mocked(useImageQuery).mockReturnValue({ isLoading: false, image: null, error: null });
    const { container } = render(<TimelineGoodness info={[record]} user={{ role: 'Teacher' }} embedded />);

    expect(screen.queryByText('บันทึกความดี')).not.toBeInTheDocument();
    expect(container.querySelector('.MuiCard-root')).toBeNull();
    expect(screen.getByText('เก็บขยะ')).toBeInTheDocument();
  });
});

describe('TimelineGoodness', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useImageQuery).mockReturnValue({ isLoading: false, image: null, error: null });
  });

  it('renders the card with its title in default mode', () => {
    render(<TimelineGoodness info={[recordWithoutImage]} user={{ role: 'Teacher' }} />);

    expect(screen.getByText('บันทึกความดี')).toHaveClass('MuiDialogTitle-root');
    expect(screen.getByText('เก็บขยะ')).toBeInTheDocument();
  });

  it('shows the empty-state message in default mode when there are no records', () => {
    render(<TimelineGoodness info={[]} user={{ role: 'Teacher' }} />);

    expect(screen.getByText('ไม่พบข้อมูลความดี')).toBeInTheDocument();
  });

  it('renders nothing in embedded mode when there are no records', () => {
    const { container } = render(<TimelineGoodness info={[]} user={{ role: 'Teacher' }} embedded />);

    expect(screen.queryByText('ไม่พบข้อมูลความดี')).not.toBeInTheDocument();
    expect(container.firstChild).toBeNull();
  });

  it('lets an admin delete a record through the identified button and reports the deleted id', () => {
    render(
      <AbilityContext value={buildAbilityFor('Admin', 'all')}>
        <TimelineGoodness info={[recordWithoutImage]} user={{ role: 'Admin' }} onDeleted={onDeleted} />
      </AbilityContext>,
    );
    const deleteButton = screen.getByRole('button');

    expect(deleteButton).toHaveAttribute('id', 'goodness-delete-button-goodness-1');
    fireEvent.click(deleteButton);

    expect(onDeleted).toHaveBeenCalledTimes(1);
    expect(onDeleted).toHaveBeenCalledWith('goodness-1');
  });

  it('hides the delete button from a teacher', () => {
    render(<TimelineGoodness info={[recordWithoutImage]} user={{ role: 'Teacher' }} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(document.getElementById('goodness-delete-button-goodness-1')).toBeNull();
  });
});
