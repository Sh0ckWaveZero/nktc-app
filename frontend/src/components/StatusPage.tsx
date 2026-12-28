'use client';

import Link from 'next/link';
import StatusIllustration, { type StatusCode } from './status-illustration';
import styles from './status-page.module.css';

type StatusPageAction = { label: string; href: string } | { label: string; onClick: () => void };

interface StatusPageProps {
  code: StatusCode;
  title: string;
  description: string;
  action: StatusPageAction;
}

/**
 * โครงหน้าเต็มจอของหน้าสถานะ (404, 401, 500 และ error boundary)
 * action เป็น link เมื่อส่ง `href` และเป็นปุ่มกดเมื่อส่ง `onClick`
 */
const StatusPage = ({ code, title, description, action }: StatusPageProps) => (
  <main id='status-page' className={styles.page}>
    <div className={styles.content}>
      <h1 className={styles.code}>
        <span className={styles.codeText}>{code}</span>
        <StatusIllustration code={code} />
      </h1>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>
      {'href' in action ? (
        <Link id='status-page-action' href={action.href} className={styles.action}>
          {action.label}
        </Link>
      ) : (
        <button id='status-page-action' type='button' onClick={action.onClick} className={styles.action}>
          {action.label}
        </button>
      )}
    </div>
  </main>
);

export default StatusPage;
