'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { BookOpen, GraduationCap, Landmark, ShieldCheck, Users } from 'lucide-react';

import { FONT_WEIGHTS, MOTION_TRANSITION } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { PERMISSIONS, ROLE_LABELS, type PermissionRole, type Permissions } from '@/configs/permissions';
import type { DepartmentOrgChart } from '@/hooks/queries/useDepartments';

interface RoleHierarchyTreeProps {
  activeRole?: PermissionRole;
  roles?: Record<PermissionRole, Permissions>;
  counts?: Partial<Record<PermissionRole, number>>;
  orgChart?: DepartmentOrgChart;
  isLoading: boolean;
  onSelect: (role: PermissionRole) => void;
}

const CONNECTOR_GAP_PX = 24;
const CONNECTOR_HALF_GAP_PX = CONNECTOR_GAP_PX / 2;
const BRANCH_HEIGHT_PX = 24;
const BRANCH_RADIUS_PX = 10;
const RAIL_LEFT_OFFSET_PX = 20;
const RAIL_PAD_LEFT_PX = 20;
const RAIL_TOP_PAD_PX = 16;
const FORK_DOT_SIZE_PX = 7;

const NODE_META: Record<PermissionRole, { scope: string; icon: ReactNode; color: string }> = {
  Admin: { scope: 'จัดการทั้งระบบและสิทธิ์', icon: <ShieldCheck size={16} strokeWidth={1.75} />, color: 'primary.main' },
  Executive: { scope: 'อ่านรายงานและประวัติทั้งวิทยาลัย', icon: <Landmark size={16} strokeWidth={1.75} />, color: 'info.main' },
  Teacher: { scope: 'ดูแลห้องที่ปรึกษาและบันทึกข้อมูล', icon: <GraduationCap size={16} strokeWidth={1.75} />, color: 'text.secondary' },
  Student: { scope: 'ดูข้อมูลเฉพาะของตัวเอง', icon: <BookOpen size={16} strokeWidth={1.75} />, color: 'text.secondary' },
  Parent: { scope: 'ยังไม่เชื่อมบัญชีกับนักเรียน', icon: <Users size={16} strokeWidth={1.75} />, color: 'text.secondary' },
};

const countGranted = (permissions?: Permissions): number => {
  if (!permissions) return 0;
  return PERMISSIONS.filter((key) => permissions[key]).length;
};

/** จุดแยกสาย (fork dot) ติดขอบล่างของการ์ดแม่แบบ absolute */
const ForkDot = ({ align = 'center' }: { align?: 'center' | 'rail' }) => (
  <Box
    aria-hidden='true'
    sx={(theme) => ({
      width: FORK_DOT_SIZE_PX,
      height: FORK_DOT_SIZE_PX,
      borderRadius: SHAPE_TOKENS.circle,
      border: `1.5px solid ${theme.palette.divider}`,
      bgcolor: 'background.paper',
      position: 'absolute',
      bottom: -(FORK_DOT_SIZE_PX / 2),
      left: align === 'center' ? '50%' : RAIL_LEFT_OFFSET_PX,
      transform: 'translateX(-50%)',
      zIndex: 2,
      display: { xs: 'none', md: 'block' },
    })}
  />
);

const TreeNodeCard = ({
  role,
  active,
  userCount,
  permissionCount,
  isLoading,
  hint,
  onSelect,
}: {
  role: PermissionRole;
  active: boolean;
  userCount?: number;
  permissionCount: number;
  isLoading: boolean;
  hint?: string;
  onSelect: (role: PermissionRole) => void;
}) => {
  const meta = NODE_META[role];
  const progress = Math.round((permissionCount / PERMISSIONS.length) * 100);

  return (
    <Box
      id={`role-tree-node-${role}`}
      component='button'
      type='button'
      aria-pressed={active}
      onClick={() => onSelect(role)}
      sx={(theme) => ({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 2,
        width: '100%',
        minWidth: 0,
        p: 4,
        border: `1px solid ${active ? theme.palette.primary.main : theme.palette.divider}`,
        borderRadius: SHAPE_TOKENS.surface,
        bgcolor: active ? 'action.hover' : 'background.paper',
        color: 'inherit',
        font: 'inherit',
        textAlign: 'left',
        cursor: 'pointer',
        position: 'relative',
        zIndex: 1,
        transition: `background-color ${MOTION_TRANSITION.control}, border-color ${MOTION_TRANSITION.control}`,
        '&:hover': { bgcolor: 'action.hover' },
        '&:focus-visible': {
          outline: '2px solid',
          outlineColor: 'primary.main',
          outlineOffset: 2,
        },
      })}
    >
      <Stack direction='row' spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        <Stack direction='row' spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
          <Box component='span' aria-hidden='true' sx={{ display: 'inline-flex', color: meta.color, flexShrink: 0 }}>
            {meta.icon}
          </Box>
          <Typography variant='body2' noWrap sx={{ fontWeight: active ? FONT_WEIGHTS.semibold : FONT_WEIGHTS.medium }}>
            {ROLE_LABELS[role]}
          </Typography>
        </Stack>
        {isLoading ? (
          <Skeleton role='status' aria-label='กำลังโหลดจำนวนผู้ใช้งาน' width={52} height={18} />
        ) : (
          <Box
            component='span'
            sx={(theme) => ({
              px: 2,
              py: 0.5,
              borderRadius: SHAPE_TOKENS.full,
              bgcolor: active ? 'background.paper' : 'action.hover',
              border: `1px solid ${active ? theme.palette.primary.main : theme.palette.divider}`,
              color: active ? 'primary.main' : 'text.secondary',
              fontSize: '0.75rem',
              fontWeight: FONT_WEIGHTS.medium,
              fontVariantNumeric: 'tabular-nums',
              lineHeight: 1.4,
              whiteSpace: 'nowrap',
            })}
          >
            {(userCount ?? 0).toLocaleString('th-TH')} บัญชี
          </Box>
        )}
      </Stack>

      <Typography variant='caption' color='text.secondary' noWrap sx={{ width: '100%' }}>
        {hint ?? meta.scope}
      </Typography>

      <Box sx={{ width: '100%', pt: 0.5 }}>
        <LinearProgress
          variant='determinate'
          value={progress}
          aria-hidden='true'
          sx={(theme) => ({
            height: 4,
            borderRadius: SHAPE_TOKENS.full,
            bgcolor: theme.palette.action.hover,
            '& .MuiLinearProgress-bar': {
              borderRadius: SHAPE_TOKENS.full,
              bgcolor: active ? theme.palette.primary.main : theme.palette.text.disabled,
            },
          })}
        />
        <Stack direction='row' sx={{ mt: 1.5, justifyContent: 'space-between' }}>
          <Typography variant='caption' color='text.secondary'>
            สิทธิ์ที่เปิดใช้
          </Typography>
          <Typography variant='caption' sx={{ fontWeight: FONT_WEIGHTS.medium, fontVariantNumeric: 'tabular-nums' }}>
            {permissionCount} / {PERMISSIONS.length}
          </Typography>
        </Stack>
      </Box>
    </Box>
  );
};

/** รายการลูกแนวตั้งแบบ left-rail พร้อมมุมโค้งเหมือน affectui */
const RailChild = ({ children }: { children: ReactNode }) => (
  <Box
    sx={(theme) => ({
      position: 'relative',
      ml: { xs: 3, md: `${RAIL_LEFT_OFFSET_PX}px` },
      pl: { xs: 3, md: `${RAIL_PAD_LEFT_PX}px` },
      pt: `${RAIL_TOP_PAD_PX}px`,
      '&::before': {
        content: '""',
        display: { xs: 'none', md: 'block' },
        position: 'absolute',
        left: 0,
        top: 0,
        height: `calc(50% + ${RAIL_TOP_PAD_PX / 2}px)`,
        width: RAIL_PAD_LEFT_PX,
        borderLeft: `1px solid ${theme.palette.divider}`,
        borderBottom: `1px solid ${theme.palette.divider}`,
        borderBottomLeftRadius: BRANCH_RADIUS_PX,
      },
    })}
  >
    {children}
  </Box>
);

const RoleHierarchyTree = ({ activeRole, roles, counts, orgChart, isLoading, onSelect }: RoleHierarchyTreeProps) => {
  const execCount = orgChart?.executives.length ?? 0;
  const deptCount = orgChart?.departments.length ?? 0;

  return (
    <Box
      aria-label='ผังขอบเขตบทบาทและสิทธิ์'
      sx={(theme) => ({
        p: { xs: 4, sm: 6 },
        bgcolor: 'background.paper',
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: SHAPE_TOKENS.surface,
      })}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ mb: 6, justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 1.5 }}
      >
        <Typography variant='subtitle2' sx={{ fontWeight: FONT_WEIGHTS.semibold }}>
          ผังสิทธิ์ตามบทบาทในระบบ
        </Typography>
        <Typography variant='caption' color='text.secondary'>
          คลิกการ์ดเพื่อเปิดแก้ไขสิทธิ์ของบทบาทนั้น
        </Typography>
      </Stack>

      {/* Level 1: Root (Admin) */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Box sx={{ width: '100%', maxWidth: 280, position: 'relative' }}>
          <TreeNodeCard
            role='Admin'
            active={activeRole === 'Admin'}
            userCount={counts?.Admin}
            permissionCount={countGranted(roles?.Admin)}
            isLoading={isLoading}
            onSelect={onSelect}
          />
          <ForkDot align='center' />
        </Box>
        <Box
          aria-hidden='true'
          sx={(theme) => ({
            width: '1px',
            height: `${BRANCH_HEIGHT_PX}px`,
            bgcolor: theme.palette.divider,
            display: { xs: 'none', md: 'block' },
          })}
        />
      </Box>

      {/* Level 2: Balanced 3-branch horizontal tree (Executive | Teacher -> Student | Parent) */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
          gap: { xs: 3, md: `${CONNECTOR_GAP_PX}px` },
          alignItems: 'start',
          mt: { xs: 3, md: 0 },
          position: 'relative',
        }}
      >
        {/* Left branch: Executive */}
        <Box
          sx={(theme) => ({
            position: 'relative',
            pt: { md: `${BRANCH_HEIGHT_PX}px` },
            '&::before': {
              content: '""',
              display: { xs: 'none', md: 'block' },
              position: 'absolute',
              top: 0,
              left: '50%',
              right: `-${CONNECTOR_HALF_GAP_PX}px`,
              height: `${BRANCH_HEIGHT_PX}px`,
              borderTop: `1px solid ${theme.palette.divider}`,
              borderLeft: `1px solid ${theme.palette.divider}`,
              borderTopLeftRadius: BRANCH_RADIUS_PX,
            },
          })}
        >
          <TreeNodeCard
            role='Executive'
            active={activeRole === 'Executive'}
            userCount={counts?.Executive}
            permissionCount={countGranted(roles?.Executive)}
            isLoading={isLoading}
            hint={execCount > 0 ? `อ่านทั้งวิทยาลัย (มี ผอ./รองฯ ${execCount} คน)` : 'อ่านรายงานและประวัติทั้งวิทยาลัย'}
            onSelect={onSelect}
          />
        </Box>

        {/* Center branch: Teacher -> Student (left-rail child) */}
        <Box
          sx={(theme) => ({
            position: 'relative',
            pt: { md: `${BRANCH_HEIGHT_PX}px` },
            '&::before': {
              content: '""',
              display: { xs: 'none', md: 'block' },
              position: 'absolute',
              top: 0,
              left: `-${CONNECTOR_HALF_GAP_PX}px`,
              right: `-${CONNECTOR_HALF_GAP_PX}px`,
              height: '1px',
              bgcolor: theme.palette.divider,
            },
            '&::after': {
              content: '""',
              display: { xs: 'none', md: 'block' },
              position: 'absolute',
              top: 0,
              left: '50%',
              width: '1px',
              height: `${BRANCH_HEIGHT_PX}px`,
              bgcolor: theme.palette.divider,
            },
          })}
        >
          <Box sx={{ position: 'relative' }}>
            <TreeNodeCard
              role='Teacher'
              active={activeRole === 'Teacher'}
              userCount={counts?.Teacher}
              permissionCount={countGranted(roles?.Teacher)}
              isLoading={isLoading}
              hint={deptCount > 0 ? `ห้องที่ปรึกษา ดูแล ${deptCount} แผนกวิชา` : 'ห้องที่ปรึกษา / แผนก'}
              onSelect={onSelect}
            />
            <ForkDot align='rail' />
          </Box>
          <RailChild>
            <TreeNodeCard
              role='Student'
              active={activeRole === 'Student'}
              userCount={counts?.Student}
              permissionCount={countGranted(roles?.Student)}
              isLoading={isLoading}
              onSelect={onSelect}
            />
          </RailChild>
        </Box>

        {/* Right branch: Parent */}
        <Box
          sx={(theme) => ({
            position: 'relative',
            pt: { md: `${BRANCH_HEIGHT_PX}px` },
            '&::before': {
              content: '""',
              display: { xs: 'none', md: 'block' },
              position: 'absolute',
              top: 0,
              left: `-${CONNECTOR_HALF_GAP_PX}px`,
              right: '50%',
              height: `${BRANCH_HEIGHT_PX}px`,
              borderTop: `1px solid ${theme.palette.divider}`,
              borderRight: `1px solid ${theme.palette.divider}`,
              borderTopRightRadius: BRANCH_RADIUS_PX,
            },
          })}
        >
          <TreeNodeCard
            role='Parent'
            active={activeRole === 'Parent'}
            userCount={counts?.Parent}
            permissionCount={countGranted(roles?.Parent)}
            isLoading={isLoading}
            onSelect={onSelect}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default RoleHierarchyTree;
