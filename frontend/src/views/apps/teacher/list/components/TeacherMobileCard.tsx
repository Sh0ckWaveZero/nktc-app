'use client';

import { Box, Card, IconButton, Typography } from '@mui/material';
import React from 'react';
import Link from 'next/link';
import { styled } from '@mui/material/styles';
import { visuallyHidden } from '@mui/utils';
import RenderAvatar from '@/@core/components/avatar';
import CustomChip from '@/@core/components/mui/chip';
import { userRoleType, userStatusType } from '@/@core/utils/types';
import { USER_STATUS_COLORS } from '../constants';
import { Teacher, getClassroomListText, getFullName, getTeacherDisplayData } from '../utils/teacherUtils';
import RowOptions from './RowOptions';
import { BriefcasePlusOutline } from '@/@core/components/icon/lucide';

const StyledLink = styled(Link)({
  display: 'flex',
  alignItems: 'center',
  textDecoration: 'none',
});

const CARD_PLACEHOLDER_HEIGHT = '15rem';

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
  <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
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
    const displayData = getTeacherDisplayData(teacher);
    const fullName = getFullName(teacher);
    const teacherOnClassroom = teacher.teacherOnClassroom || [];
    const loginCount = teacher.loginCountByUser?.length || 0;
    const role = teacher.user?.role || '';
    const status = typeof teacher.status === 'string' ? teacher.status.toLowerCase() : '';
    const statusLabel = userStatusType[teacher.status as string];

    return (
      <Card
        variant='outlined'
        sx={{
          p: { xs: 2.5, sm: 3 },
          ...(deferRender && {
            contentVisibility: 'auto',
            containIntrinsicInlineSize: 'none',
            containIntrinsicBlockSize: `auto ${CARD_PLACEHOLDER_HEIGHT}`,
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
                    fontWeight: 600,
                    color: 'text.primary',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {fullName}
                </Typography>
              </StyledLink>
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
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
            gap: 2,
          }}
        >
          <Box>
            <InfoLabel>บทบาท</InfoLabel>
            <Typography variant='body2'>{userRoleType[role] ?? 'ไม่ระบุ'}</Typography>
          </Box>

          <Box>
            <InfoLabel>สถานะ</InfoLabel>
            {status === 'active' ? (
              <Typography variant='body2'>{statusLabel}</Typography>
            ) : (
              <CustomChip
                skin='light'
                size='small'
                label={statusLabel}
                color={USER_STATUS_COLORS[status]}
                sx={{ color: 'text.primary' }}
              />
            )}
          </Box>

          <Box>
            <InfoLabel>เข้าใช้งาน</InfoLabel>
            <Typography variant='body2'>{loginCount} วัน</Typography>
          </Box>

          <Box>
            <InfoLabel>ครูประจำชั้น</InfoLabel>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box component='span' sx={visuallyHidden}>
                {getClassroomListText(teacher.classroomNames || [])}
              </Box>
              <Typography variant='body2' aria-hidden='true'>
                {teacherOnClassroom.length} ห้อง
              </Typography>
              <IconButton
                id={`teacher-card-add-classroom-${teacher.id}`}
                size='small'
                onClick={() => onAddClassroom(teacher)}
                aria-label='เพิ่มห้องที่ปรึกษา'
              >
                <BriefcasePlusOutline fontSize='small' />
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
