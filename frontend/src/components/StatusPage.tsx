'use client';

import type { CSSProperties } from 'react';

import Link from 'next/link';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

type StatusPageAction = { label: string; href: string } | { label: string; onClick: () => void };

interface StatusPageProps {
  code: string;
  title: string;
  description: string;
  action: StatusPageAction;
}

// global-error แทนที่ root layout จึงไม่มีธีม ค่า radius ใช้ตัวแปรธีมเมื่อมี และใช้ค่ากลางเมื่อไม่มี
const TEXT_PRIMARY = 'var(--mui-palette-text-primary, #333)';
const TEXT_SECONDARY = 'var(--mui-palette-text-secondary, #555)';
const ACTION_BACKGROUND = 'var(--mui-palette-primary-main, #1976d2)';
const ACTION_TEXT = 'var(--mui-palette-primary-contrastText, #fff)';

const PAGE_STYLE: CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  maxWidth: '600px',
  margin: '0 auto',
  padding: '20px',
};

const CARD_STYLE: CSSProperties = {
  padding: '40px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
};

const MESSAGE_STYLE: CSSProperties = {
  marginBottom: '64px',
  display: 'flex',
  alignItems: 'center',
  flexDirection: 'column',
};

const CODE_STYLE: CSSProperties = {
  margin: '0 0 20px 0',
  fontSize: '8rem',
  fontWeight: 'bold',
  color: TEXT_PRIMARY,
};

const TITLE_STYLE: CSSProperties = {
  margin: '0 0 20px 0',
  fontSize: '1.5rem',
  color: TEXT_SECONDARY,
};

const DESCRIPTION_STYLE: CSSProperties = { margin: 0, color: TEXT_SECONDARY };

const ACTION_STYLE: CSSProperties = {
  display: 'inline-block',
  padding: '12px 44px',
  backgroundColor: ACTION_BACKGROUND,
  color: ACTION_TEXT,
  borderRadius: SHAPE_TOKENS.compact,
  fontSize: '14px',
  fontWeight: 500,
};

const LINK_STYLE: CSSProperties = { ...ACTION_STYLE, textDecoration: 'none' };

const BUTTON_STYLE: CSSProperties = { ...ACTION_STYLE, border: 'none', cursor: 'pointer' };

const NOT_FOUND_MESSAGE_STYLE: CSSProperties = {
  gap: '8px',
  marginBottom: '24px',
  display: 'flex',
  alignItems: 'center',
  flexDirection: 'column',
};

const NOT_FOUND_CODE_STYLE: CSSProperties = {
  margin: 0,
  fontSize: 'clamp(3.25rem, 12vw, 4.5rem)',
  lineHeight: 1.05,
  fontWeight: 700,
  color: TEXT_PRIMARY,
};

const NOT_FOUND_TITLE_STYLE: CSSProperties = {
  margin: 0,
  fontSize: '1.125rem',
  lineHeight: 1.45,
  color: TEXT_SECONDARY,
};

const NOT_FOUND_PAGE_STYLE: CSSProperties = {
  ...PAGE_STYLE,
  width: '100%',
  minHeight: '100svh',
  maxWidth: '640px',
  boxSizing: 'border-box',
  padding: '16px',
  fontFamily: 'var(--font-app), Kanit, "Noto Sans Thai", Sarabun, sans-serif',
};

const NOT_FOUND_CARD_STYLE: CSSProperties = {
  ...CARD_STYLE,
  width: '100%',
  boxSizing: 'border-box',
  padding: 'clamp(24px, 5vw, 32px)',
  backgroundColor: 'var(--mui-palette-background-paper, #fff)',
  border: '1px solid var(--mui-palette-divider, #e3e8ef)',
  borderRadius: 'var(--shape-surface, 8px)',
};

const NOT_FOUND_ACTION_STYLE: CSSProperties = {
  ...ACTION_STYLE,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxSizing: 'border-box',
  minHeight: 'var(--status-page-404-action-height, 40px)',
  padding: '0 20px',
  borderRadius: 'var(--shape-control, 6px)',
  fontFamily: 'inherit',
  lineHeight: 1.45,
};

// ชุดสไตล์ครบทั้งหน้า แยกตามปกติ (401, 500) และ 404 เพื่อให้เลือกครั้งเดียวแทนเช็กทีละจุด
interface StatusPageVariant {
  page: CSSProperties;
  card: CSSProperties;
  message: CSSProperties;
  code: CSSProperties;
  title: CSSProperties;
  link: CSSProperties;
  button: CSSProperties;
  actionClassName?: string;
}

const STANDARD_VARIANT: StatusPageVariant = {
  page: PAGE_STYLE,
  card: CARD_STYLE,
  message: MESSAGE_STYLE,
  code: CODE_STYLE,
  title: TITLE_STYLE,
  link: LINK_STYLE,
  button: BUTTON_STYLE,
};

const NOT_FOUND_VARIANT: StatusPageVariant = {
  page: NOT_FOUND_PAGE_STYLE,
  card: NOT_FOUND_CARD_STYLE,
  message: NOT_FOUND_MESSAGE_STYLE,
  code: NOT_FOUND_CODE_STYLE,
  title: NOT_FOUND_TITLE_STYLE,
  link: { ...NOT_FOUND_ACTION_STYLE, textDecoration: 'none' },
  button: { ...NOT_FOUND_ACTION_STYLE, border: 'none', cursor: 'pointer' },
  actionClassName: 'status-page-404-action',
};

/**
 * โครงหน้าเต็มจอของหน้าสถานะ (404, 401, 500 และ error boundary)
 * action เป็น link เมื่อส่ง `href` และเป็นปุ่มกดเมื่อส่ง `onClick`
 */
const StatusPage = ({ code, title, description, action }: StatusPageProps) => {
  const isNotFound = code === '404';
  const variant = isNotFound ? NOT_FOUND_VARIANT : STANDARD_VARIANT;

  return (
    <main style={variant.page}>
      {isNotFound && (
        <style>{`@media (max-width: 600px) { .status-page-404-action { --status-page-404-action-height: 44px; } }`}</style>
      )}
      <div style={variant.card}>
        <div style={variant.message}>
          <h1 style={variant.code}>{code}</h1>
          <h2 style={variant.title}>{title}</h2>
          <p style={DESCRIPTION_STYLE}>{description}</p>
        </div>
        {'href' in action ? (
          <Link href={action.href} style={variant.link} className={variant.actionClassName}>
            {action.label}
          </Link>
        ) : (
          <button type='button' onClick={action.onClick} style={variant.button} className={variant.actionClassName}>
            {action.label}
          </button>
        )}
      </div>
    </main>
  );
};

export default StatusPage;
