'use client';

import { BriefcasePlusOutline, SchoolOutline } from 'mdi-material-ui';
import { Badge, Box, Card, IconButton, Typography } from '@mui/material';
import React from 'react';
import Link from 'next/link';
import { alpha, styled, useTheme } from '@mui/material/styles';
import { visuallyHidden } from '@mui/utils';
import RenderAvatar from '@/@core/components/avatar';
import CustomChip from '@/@core/components/mui/chip';
import { userRoleType, userStatusType } from '@/@core/utils/types';
import { USER_ROLE_ICONS, USER_STATUS_COLORS } from '../constants';
import { Teacher, getClassroomListText, getFullName, getTeacherDisplayData } from '../utils/teacherUtils';
import RowOptions from './RowOptions';

const StyledLink = styled(Link)({
  display: 'flex',
  alignItems: 'center',
  textDecoration: 'none',
});

// Placeholder height of a card that the browser has not rendered yet (see content-visibility below)
const DEFERRED_CARD_HEIGHT = '15rem';

interface TeacherMobileCardProps {
  teacher: Teacher;
  deferRender?: boolean;
  onEdit: (teacher: Teacher) => void;
  onDelete: (teacher: Teacher) => void;
  onChangePassword: (teacher: Teacher) => void;
  onResetMfa?: (teacher: Teacher) => void;
  onResetPasskey?: (teacher: Teacher) => void;
  isAdmin?: boolean;
  onAddClassroom: (teacher: Teacher) => void;
  onMenuOpen?: () => void;
}

const InfoLabel = ({ children }: { children: React.ReactNode }) => (
  <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 0.5 }}>
    {children}
  </Typography>
);

const TeacherMobileCard = React.memo(
  ({
    teacher,
    deferRender = false,
    onEdit,
    onDelete,
    onChangePassword,
    onResetMfa,
    onResetPasskey,
    isAdmin,
    onAddClassroom,
    onMenuOpen,
  }: TeacherMobileCardProps) => {
    const theme = useTheme();
    const displayData = getTeacherDisplayData(teacher);
    const fullName = getFullName(teacher);
    const teacherOnClassroom = teacher.teacherOnClassroom || [];
    const loginCount = teacher.loginCountByUser?.length || 0;
    const role = teacher.user?.role || '';
    const roleKey = role.toLowerCase();
    const status = typeof teacher.status === 'string' ? teacher.status.toLowerCase() : '';

    const classroomColor = teacherOnClassroom.length > 0 ? theme.palette.success.main : theme.palette.action.disabled;

    return (
      <Card
        sx={{
          mb: 2,
          p: { xs: 2.5, sm: 3 },
          borderRadius: 3,
          border: '1px solid',
          borderColor: (theme) => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.2 : 0.1),
          background: (theme) =>
            theme.palette.mode === 'dark'
              ? `linear-gradient(145deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.background.paper, 0.98)} 55%)`
              : `linear-gradient(145deg, ${alpha(theme.palette.primary.main, 0.04)} 0%, ${theme.palette.background.paper} 55%)`,
          boxShadow: (theme) =>
            `0 10px 24px ${alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.12 : 0.07)}`,
          // Cards added by infinite scroll start below the fold, so the browser can skip rendering them until scrolled to
          ...(deferRender && {
            contentVisibility: 'auto',
            containIntrinsicInlineSize: 'none',
            containIntrinsicBlockSize: `auto ${DEFERRED_CARD_HEIGHT}`,
          }),
        }}
      >
        {/* Header row: avatar + name + actions */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5, mb: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, minWidth: 0 }}>
            <RenderAvatar row={displayData} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <StyledLink href={`/apps/user/view/${teacher.id}`} passHref prefetch={false}>
                <Typography
                  variant='body2'
                  sx={{
                    fontWeight: 800,
                    color: 'text.primary',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {fullName}
                </Typography>
              </StyledLink>
              <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 700 }}>
                @{displayData.username}
              </Typography>
            </Box>
          </Box>
          <RowOptions
            row={teacher}
            handleEdit={onEdit}
            handleDelete={onDelete}
            handleChangePassword={onChangePassword}
            handleResetMfa={onResetMfa}
            handleResetPasskey={onResetPasskey}
            isAdmin={isAdmin}
            onMenuOpen={onMenuOpen}
          />
        </Box>

        {/* Info grid: 2 columns */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 1.5,
          }}
        >
          <Box
            sx={{
              minHeight: 72,
              p: 1.75,
              borderRadius: 2,
              border: (theme) =>
                `1px solid ${alpha(theme.palette.info.main, theme.palette.mode === 'dark' ? 0.2 : 0.14)}`,
              bgcolor: (theme) => alpha(theme.palette.info.main, theme.palette.mode === 'dark' ? 0.1 : 0.065),
            }}
          >
            <InfoLabel>บทบาท</InfoLabel>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {USER_ROLE_ICONS[roleKey]}
              <Typography variant='body2' sx={{ fontWeight: 600 }}>
                {userRoleType[role] ?? 'ไม่ระบุ'}
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              minHeight: 72,
              p: 1.75,
              borderRadius: 2,
              border: (theme) =>
                `1px solid ${alpha(theme.palette.success.main, theme.palette.mode === 'dark' ? 0.2 : 0.14)}`,
              bgcolor: (theme) => alpha(theme.palette.success.main, theme.palette.mode === 'dark' ? 0.1 : 0.065),
            }}
          >
            <InfoLabel>สถานะ</InfoLabel>
            <CustomChip
              skin='light'
              size='small'
              label={userStatusType[teacher.status as string]}
              color={USER_STATUS_COLORS[status]}
              sx={{ color: 'text.primary' }}
            />
          </Box>

          <Box
            sx={{
              minHeight: 72,
              p: 1.75,
              borderRadius: 2,
              border: (theme) =>
                `1px solid ${alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.2 : 0.12)}`,
              bgcolor: (theme) => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.1 : 0.055),
            }}
          >
            <InfoLabel>เข้าใช้งาน</InfoLabel>
            <Typography variant='body2' sx={{ fontWeight: 600 }}>
              {loginCount} วัน
            </Typography>
          </Box>

          <Box
            sx={{
              minHeight: 72,
              p: 1.75,
              borderRadius: 2,
              border: (theme) =>
                `1px solid ${alpha(teacherOnClassroom.length > 0 ? theme.palette.success.main : theme.palette.divider, teacherOnClassroom.length > 0 ? (theme.palette.mode === 'dark' ? 0.22 : 0.16) : 1)}`,
              bgcolor: (theme) =>
                teacherOnClassroom.length > 0
                  ? alpha(theme.palette.success.main, theme.palette.mode === 'dark' ? 0.12 : 0.075)
                  : alpha(theme.palette.action.disabled, theme.palette.mode === 'dark' ? 0.08 : 0.05),
            }}
          >
            <InfoLabel>ครูประจำชั้น</InfoLabel>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              {/* บนการ์ดไม่มี tooltip แสดงรายชื่อชั้นเรียน จึงให้ข้อความนี้แก่ screen reader อย่างเดียว */}
              <Box component='span' sx={visuallyHidden}>
                {getClassroomListText(teacher.classroomNames || [])}
              </Box>
              <Badge
                badgeContent={teacherOnClassroom.length}
                showZero
                sx={{
                  // สีขาวบนสีหลักของธีมคอนทราสต์ต่ำกว่า 4.5:1 ในโหมดสว่าง จึงใช้คู่สีของตัวอักษรหลักแทน
                  '& .MuiBadge-badge': {
                    fontSize: 8,
                    height: 16,
                    minWidth: 16,
                    color: 'background.paper',
                    bgcolor: 'text.primary',
                  },
                }}
              >
                <SchoolOutline sx={{ fontSize: 20, color: classroomColor }} />
              </Badge>
              <IconButton
                size='small'
                onClick={() => onAddClassroom(teacher)}
                sx={{
                  p: 0.75,
                  border: (theme) => `1px solid ${alpha(theme.palette.success.main, 0.22)}`,
                  bgcolor: (theme) => alpha(theme.palette.success.main, 0.1),
                  '&:hover': {
                    bgcolor: (theme) => alpha(theme.palette.success.main, 0.16),
                  },
                }}
                aria-label='เพิ่มห้องที่ปรึกษา'
              >
                <BriefcasePlusOutline fontSize='small' sx={{ color: 'success.main' }} />
              </IconButton>
            </Box>
          </Box>
        </Box>
      </Card>
    );
  },
);

TeacherMobileCard.displayName = 'TeacherMobileCard';

export default TeacherMobileCard;
