import { fireEvent, render, screen, within } from '@testing-library/react';
import type { CSSProperties, ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import StatusPage from '../StatusPage';

vi.mock('next/link', () => ({
  default: ({
    children,
    href,
    className,
    style,
  }: {
    children: ReactNode;
    href: string;
    className?: string;
    style?: CSSProperties;
  }) => (
    <a href={href} className={className} style={style}>
      {children}
    </a>
  ),
}));

describe('StatusPage', () => {
  it('shows the code, title and description inside one main landmark', () => {
    render(
      <StatusPage
        code='404'
        title='ไม่พบหน้าที่ต้องการ'
        description='ขออภัย เราไม่พบหน้าที่คุณกำลังมองหา'
        action={{ label: 'กลับสู่หน้าหลัก', href: '/home' }}
      />,
    );

    const main = screen.getByRole('main');

    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(main).toHaveTextContent('ไม่พบหน้าที่ต้องการ');
    expect(within(main).getByRole('heading', { level: 1 })).toHaveTextContent('404');
    expect(main).toHaveTextContent('ขออภัย เราไม่พบหน้าที่คุณกำลังมองหา');
  });

  it('links to the given href when the action has one', () => {
    render(
      <StatusPage
        code='401'
        title='ไม่ได้รับอนุญาต'
        description='คุณไม่ได้รับอนุญาตให้เข้าถึงหน้านี้'
        action={{ label: 'กลับสู่หน้าหลัก', href: '/home' }}
      />,
    );

    expect(screen.getByRole('link', { name: 'กลับสู่หน้าหลัก' })).toHaveAttribute('href', '/home');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it.each(['401', '404', '500'] as const)('draws %s as decoration and keeps the code readable as text', (code) => {
    const { container } = render(
      <StatusPage code={code} title='หัวข้อ' description='รายละเอียด' action={{ label: 'กลับ', href: '/home' }} />,
    );

    expect(screen.getByRole('heading', { level: 1, name: code })).toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('runs the given handler from a button when the action has no href', () => {
    const handleReset = vi.fn();

    render(
      <StatusPage
        code='500'
        title='เกิดข้อผิดพลาด'
        description='ขออภัย เกิดข้อผิดพลาดในระบบ'
        action={{ label: 'ลองใหม่อีกครั้ง', onClick: handleReset }}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'ลองใหม่อีกครั้ง' }));

    expect(handleReset).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
