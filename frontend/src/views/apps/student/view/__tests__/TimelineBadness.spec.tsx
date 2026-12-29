import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildAbilityFor } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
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

    expect(screen.getByText('บันทึกความประพฤติ')).toHaveClass('MuiDialogTitle-root');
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
    render(
      <AbilityContext value={buildAbilityFor('Admin', 'all')}>
        <TimelineBadness info={[record]} user={{ role: 'Admin' }} onDeleted={onDeleted} />
      </AbilityContext>,
    );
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

  it('says so when the image fails to load instead of showing the stock avatar', () => {
    vi.mocked(useImageQuery).mockReturnValue({
      isLoading: false,
      image: '/images/avatars/1.png',
      error: new Error('404'),
    });
    render(<TimelineBadness info={[{ ...record, image: '/statics/a.webp' }]} user={{ role: 'Teacher' }} />);

    expect(screen.getByText('โหลดรูปไม่สำเร็จ')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('lists the newest record first with the student and the total on top', () => {
    render(
      <TimelineBadness
        info={[
          record,
          { ...record, id: 'badness-2', badnessDetail: 'แต่งกายผิดระเบียบ', badDate: '2026-02-01T09:00:00.000Z' },
        ]}
        user={{ role: 'Teacher' }}
        studentLabel='นายตัวอย่าง ทดสอบ'
      />,
    );

    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('แต่งกายผิดระเบียบ');
    expect(screen.getByText('นายตัวอย่าง ทดสอบ')).toBeInTheDocument();
    expect(screen.getByText('2 ครั้ง รวม 10 คะแนน')).toBeInTheDocument();
    expect(screen.getByText(/ เวลา 16:00 น\.$/, { selector: 'li:first-of-type p' })).toBeInTheDocument();
  });
});
