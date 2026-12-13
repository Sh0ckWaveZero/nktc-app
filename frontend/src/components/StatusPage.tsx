'use client';

import type { CSSProperties } from 'react';

import Link from 'next/link';

type StatusPageAction = { label: string; href: string } | { label: string; onClick: () => void };

interface StatusPageProps {
  code: string;
  title: string;
  description: string;
  action: StatusPageAction;
}

// global-error แทนที่ root layout จึงไม่มีธีม สีจึงอ่านจากตัวแปรของธีมโดยมีค่าสำรองไว้สำหรับหน้านั้น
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
  borderRadius: '4px',
  fontSize: '14px',
  fontWeight: 500,
};

const LINK_STYLE: CSSProperties = { ...ACTION_STYLE, textDecoration: 'none' };

const BUTTON_STYLE: CSSProperties = { ...ACTION_STYLE, border: 'none', cursor: 'pointer' };

/**
 * โครงหน้าเต็มจอของหน้าสถานะ (404, 401, 500 และ error boundary)
 * action เป็น link เมื่อส่ง `href` และเป็นปุ่มกดเมื่อส่ง `onClick`
 */
const StatusPage = ({ code, title, description, action }: StatusPageProps) => (
  <main style={PAGE_STYLE}>
    <div style={CARD_STYLE}>
      <div style={MESSAGE_STYLE}>
        <h1 style={CODE_STYLE}>{code}</h1>
        <h2 style={TITLE_STYLE}>{title}</h2>
        <p style={DESCRIPTION_STYLE}>{description}</p>
      </div>
      {'href' in action ? (
        <Link href={action.href} style={LINK_STYLE}>
          {action.label}
        </Link>
      ) : (
        <button type='button' onClick={action.onClick} style={BUTTON_STYLE}>
          {action.label}
        </button>
      )}
    </div>
  </main>
);

export default StatusPage;
