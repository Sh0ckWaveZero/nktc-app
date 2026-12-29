import type { AuditLog } from '@/types/apps/userTypes';

/** Who did it. A deleted user has no profile left, so only the recorded username is shown. */
export const getActor = ({ actor, createdBy }: Pick<AuditLog, 'actor' | 'createdBy'>) =>
  actor?.name
    ? { name: actor.name, username: actor.username }
    : { name: actor?.username ?? createdBy ?? 'ไม่ทราบผู้ใช้', username: '' };
