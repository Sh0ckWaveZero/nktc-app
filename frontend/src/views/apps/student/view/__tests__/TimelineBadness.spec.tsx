import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import useImageQuery from '@/hooks/useImageQuery';
import type { StudentBadnessRecord } from '@/types/apps/studentTypes';
import TimelineBadness from '../TimelineBadness';

vi.mock('@/hooks/useImageQuery', () => ({ default: vi.fn() }));

const onDeleted = vi.fn(() => null);
const record: StudentBadnessRecord = {
  id: 'badness-1',
  badnessDetail: 'มาสาย',
  badnessScore: 5,
  badDate: '2026-01-11T09:00:00.000Z',
  image: null,
};

describe('TimelineBadness', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useImageQuery).mockReturnValue({ isLoading: false, image: null, error: null });
  });

  it('renders the card with its title in default mode', () => {
    render(<TimelineBadness info={[record]} user={{ role: 'Teacher' }} />);

    expect(screen.getByText('บันทึกความประพฤติ')).toHaveClass('MuiCardHeader-title');
    expect(screen.getByText('มาสาย')).toBeInTheDocument();
    expect(screen.getByText('ไม่มีรูปภาพ')).toBeInTheDocument();
  });

  it('shows the no-image text for a record without an image even when the hook returns the stock avatar', () => {
    vi.mocked(useImageQuery).mockReturnValue({ isLoading: false, image: '/images/avatars/1.png', error: null });
    render(<TimelineBadness info={[record]} user={{ role: 'Teacher' }} />);

    expect(screen.getByText('ไม่มีรูปภาพ')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'เปิดรูปภาพบันทึกความประพฤติ' })).not.toBeInTheDocument();
    expect(screen.queryByRole('img', { name: '/images/avatars/1.png' })).not.toBeInTheDocument();
  });

  it('renders only the timeline without title or card in embedded mode', () => {
    const { container } = render(<TimelineBadness info={[record]} user={{ role: 'Teacher' }} embedded />);

    expect(screen.queryByText('บันทึกความประพฤติ')).not.toBeInTheDocument();
    expect(container.querySelector('.MuiCard-root')).toBeNull();
    expect(screen.getByText('มาสาย')).toBeInTheDocument();
  });

  it('lets an admin delete a record through the identified button and reports the deleted id', () => {
    render(<TimelineBadness info={[record]} user={{ role: 'Admin' }} onDeleted={onDeleted} />);
    const deleteButton = screen.getByRole('button');

    expect(deleteButton).toHaveAttribute('id', 'badness-delete-button-badness-1');
    fireEvent.click(deleteButton);

    expect(onDeleted).toHaveBeenCalledTimes(1);
    expect(onDeleted).toHaveBeenCalledWith('badness-1');
  });

  it('hides the delete button from a teacher', () => {
    render(<TimelineBadness info={[record]} user={{ role: 'Teacher' }} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(document.getElementById('badness-delete-button-badness-1')).toBeNull();
  });
});
