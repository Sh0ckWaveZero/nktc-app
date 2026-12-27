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

  it('centers the 404 action label and keeps the card responsive without a theme provider', () => {
    render(
      <StatusPage
        code='404'
        title='ไม่พบหน้าที่ต้องการ'
        description='ลิงก์อาจผิดหรือหน้านี้ถูกย้ายแล้ว'
        action={{ label: 'กลับสู่หน้าหลัก', href: '/home' }}
      />,
    );

    const main = screen.getByRole('main');
    const card = main.querySelector('div');
    const action = screen.getByRole('link', { name: 'กลับสู่หน้าหลัก' });

    expect(main).toHaveStyle({ minHeight: '100svh', width: '100%', boxSizing: 'border-box' });
    expect(card).toHaveStyle({ width: '100%', boxSizing: 'border-box' });
    expect(main.style.fontFamily).toContain('var(--font-app)');
    expect(action.getAttribute('style')).toContain('display: inline-flex');
    expect(action.getAttribute('style')).toContain('align-items: center');
    expect(action.getAttribute('style')).toContain('justify-content: center');
    expect(action.getAttribute('style')).toContain('min-height: var(--status-page-404-action-height, 40px)');
    expect(action.getAttribute('style')).toContain('font-family: inherit');
    expect(main.querySelector('style')?.textContent).toContain('--status-page-404-action-height: 44px');
    expect(action).toHaveAttribute('href', '/home');
  });

  it('leaves non-404 presentation unchanged and only centers a 404 button action', () => {
    const handleReset = vi.fn();

    const { rerender } = render(
      <StatusPage
        code='401'
        title='ไม่ได้รับอนุญาต'
        description='คุณไม่ได้รับอนุญาตให้เข้าถึงหน้านี้'
        action={{ label: 'กลับสู่หน้าหลัก', href: '/home' }}
      />,
    );
    expect(screen.getByRole('main').getAttribute('style')).toContain('min-height: 100vh');
    expect(screen.getByRole('main').getAttribute('style')).toContain('max-width: 600px');
    expect(screen.getByRole('main').getAttribute('style')).toContain('padding: 20px');
    expect(screen.getByRole('link')).toHaveStyle({ display: 'inline-block', padding: '12px 44px' });
    expect(screen.getByRole('main').querySelector('style')).toBeNull();

    rerender(
      <StatusPage
        code='404'
        title='ไม่พบหน้าที่ต้องการ'
        description='ไม่พบหน้านี้'
        action={{ label: 'ลองใหม่อีกครั้ง', onClick: handleReset }}
      />,
    );
    const button = screen.getByRole('button', { name: 'ลองใหม่อีกครั้ง' });

    expect(button).toHaveStyle({ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' });
    fireEvent.click(button);
    expect(handleReset).toHaveBeenCalledTimes(1);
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
