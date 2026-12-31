'use client';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Landmark } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

import RenderAvatar from '@/@core/components/avatar';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import httpClient from '@/@core/utils/http';
import DepartmentIcon from '@/components/department-icon';
import { authConfig } from '@/configs/auth';
import type { DepartmentOrgChart } from '@/hooks/queries/useDepartments';
import { queryKeys } from '@/libs/react-query/queryKeys';

interface CollegeOrgChartDialogProps {
  open: boolean;
  onClose: () => void;
}

const CollegeOrgChartDialog = ({ open, onClose }: CollegeOrgChartDialogProps) => {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [...queryKeys.departments.all, 'org-chart'] as const,
    queryFn: async ({ signal }) =>
      (await httpClient.get<DepartmentOrgChart>(`${authConfig.departmentEndpoint}/org-chart`, { signal })).data,
    enabled: open,
    staleTime: 60 * 1000,
  });

  const directors = (data?.executives ?? []).filter((person) => person.jobTitle === 'ผู้อำนวยการ');
  const otherExecutives = (data?.executives ?? []).filter((person) => person.jobTitle !== 'ผู้อำนวยการ');
  const departments = data?.departments ?? [];
  const maxStudents = Math.max(1, ...departments.map((dept) => dept.studentCount));

  return (
    <Dialog
      open={open}
      fullWidth
      maxWidth='lg'
      onClose={ignoreBackdropClose(onClose)}
      aria-labelledby='college-org-chart-title'
    >
      <AppDialogTitle
        id='college-org-chart-title'
        title='ผังโครงสร้างวิทยาลัย'
        description='แยกตามฝ่ายบริหาร แผนกวิชา และระดับชั้น (ปวช. / ปวส. / ป.ตรี)'
        onClose={onClose}
        closeId='college-org-chart-close-btn'
      />
      <DialogContent sx={{ borderTop: 1, borderColor: 'divider', py: 4 }}>
        {isLoading ? (
          <Stack spacing={3} role='status' aria-label='กำลังโหลดผังโครงสร้างวิทยาลัย'>
            <Skeleton variant='rounded' height={76} sx={{ width: 280, mx: 'auto', borderRadius: SHAPE_TOKENS.surface }} />
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
                gap: 2.5,
              }}
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} variant='rounded' height={140} sx={{ borderRadius: SHAPE_TOKENS.surface }} />
              ))}
            </Box>
          </Stack>
        ) : isError ? (
          <Alert severity='error' action={<Button onClick={() => void refetch()}>ลองอีกครั้ง</Button>}>
            โหลดผังโครงสร้างวิทยาลัยไม่สำเร็จ
          </Alert>
        ) : (
          <Stack spacing={0} sx={{ alignItems: 'stretch' }}>
            {/* Top: Executive branch */}
            <Box
              sx={(theme) => ({
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
                pb: 3,
                borderBottom: `1px solid ${theme.palette.divider}`,
              })}
            >
              <Stack direction='row' spacing={1} sx={{ alignItems: 'center', color: 'info.main' }}>
                <Landmark size={16} strokeWidth={1.75} />
                <Typography variant='subtitle2' sx={{ fontWeight: FONT_WEIGHTS.semibold, color: 'text.primary' }}>
                  ฝ่ายบริหาร
                </Typography>
                <StatusBadge compact tone='info' label={`${data?.executives.length ?? 0} คน`} />
              </Stack>
              {directors.length === 0 && otherExecutives.length === 0 ? (
                <Typography variant='body2' color='text.secondary'>
                  ยังไม่มีข้อมูลผู้บริหารในระบบ สามารถตั้งค่าบทบาทผู้บริหารได้ที่หน้าจัดการผู้ใช้งาน
                </Typography>
              ) : (
                <Stack spacing={0} sx={{ width: '100%', alignItems: 'center' }}>
                  {directors.length > 0 && (
                    <>
                      <Stack direction='row' spacing={2} sx={{ flexWrap: 'wrap', justifyContent: 'center', rowGap: 2 }}>
                        {directors.map((person) => (
                          <Box
                            key={person.userId}
                            sx={(theme) => ({
                              display: 'flex',
                              alignItems: 'center',
                              minWidth: 230,
                              px: 3,
                              py: 2,
                              bgcolor: 'background.paper',
                              border: `1px solid ${theme.palette.primary.main}`,
                              borderRadius: SHAPE_TOKENS.surface,
                            })}
                          >
                            <RenderAvatar row={{ id: person.userId, firstName: person.name, lastName: '', avatar: person.avatar || '' }} />
                            <Box sx={{ minWidth: 0 }}>
                              <Typography variant='body2' noWrap sx={{ fontWeight: FONT_WEIGHTS.semibold }}>
                                {person.name}
                              </Typography>
                              <Typography variant='caption' color='text.secondary' noWrap>
                                {person.jobTitle}
                              </Typography>
                            </Box>
                          </Box>
                        ))}
                      </Stack>
                      <Box aria-hidden='true' sx={(theme) => ({ width: '1px', height: 18, bgcolor: theme.palette.divider, mx: 'auto' })} />
                    </>
                  )}
                  {otherExecutives.length > 0 && (
                    <Stack direction='row' spacing={2} sx={{ flexWrap: 'wrap', justifyContent: 'center', rowGap: 2 }}>
                      {otherExecutives.map((person) => (
                        <Box
                          key={person.userId}
                          sx={(theme) => ({
                            display: 'flex',
                            alignItems: 'center',
                            minWidth: 230,
                            px: 3,
                            py: 2,
                            bgcolor: 'background.paper',
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: SHAPE_TOKENS.surface,
                          })}
                        >
                          <RenderAvatar row={{ id: person.userId, firstName: person.name, lastName: '', avatar: person.avatar || '' }} />
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant='body2' noWrap sx={{ fontWeight: FONT_WEIGHTS.medium }}>
                              {person.name}
                            </Typography>
                            <Typography variant='caption' color='text.secondary' noWrap>
                              {person.jobTitle || 'ผู้บริหาร'}
                            </Typography>
                          </Box>
                        </Box>
                      ))}
                    </Stack>
                  )}
                </Stack>
              )}
            </Box>

            <Box aria-hidden='true' sx={(theme) => ({ width: '1px', height: 20, bgcolor: theme.palette.divider, mx: 'auto' })} />

            {/* Bottom: Departments -> Levels left-rail breakdown */}
            <Stack spacing={2.5}>
              <Stack direction='row' spacing={1} sx={{ alignItems: 'center', justifyContent: 'center' }}>
                <Typography variant='subtitle2' sx={{ fontWeight: FONT_WEIGHTS.semibold }}>
                  แผนกวิชาและระดับชั้น
                </Typography>
                <StatusBadge compact tone='neutral' label={`${departments.length} แผนก`} />
              </Stack>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' },
                  gap: 2.5,
                }}
              >
                {departments.map((dept) => {
                  const share = Math.round((dept.studentCount / maxStudents) * 100);
                  const levels = dept.levels ?? [];
                  return (
                    <Box
                      key={dept.id}
                      sx={(theme) => ({
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 1.5,
                        p: 2.5,
                        bgcolor: 'background.paper',
                        border: `1px solid ${theme.palette.divider}`,
                        borderRadius: SHAPE_TOKENS.surface,
                      })}
                    >
                      <Stack direction='row' spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
                        <DepartmentIcon name={dept.name} icon={dept.icon} size={28} />
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography
                            noWrap
                            title={dept.name}
                            sx={{ fontSize: TYPE_SCALE.body.size, fontWeight: FONT_WEIGHTS.semibold }}
                          >
                            {dept.name}
                          </Typography>
                          <Typography variant='caption' color='text.secondary' noWrap sx={{ fontVariantNumeric: 'tabular-nums' }}>
                            ครู {dept.teacherCount} ห้อง {dept.classroomCount} นักเรียน {dept.studentCount}
                          </Typography>
                        </Box>
                      </Stack>

                      <LinearProgress
                        variant='determinate'
                        value={share}
                        aria-hidden='true'
                        sx={(theme) => ({
                          height: 4,
                          borderRadius: SHAPE_TOKENS.full,
                          bgcolor: theme.palette.action.hover,
                          '& .MuiLinearProgress-bar': {
                            borderRadius: SHAPE_TOKENS.full,
                            bgcolor: theme.palette.info.main,
                          },
                        })}
                      />

                      <Box sx={(theme) => ({ pt: 1.25, borderTop: `1px solid ${theme.palette.divider}` })}>
                        {dept.headTeacher ? (
                          <Stack direction='row' spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
                            <RenderAvatar
                              row={{
                                id: dept.headTeacher.teacherId,
                                firstName: dept.headTeacher.name,
                                lastName: '',
                                avatar: dept.headTeacher.avatar || '',
                              }}
                              customStyle={{ width: 24, height: 24, mr: 0.75, fontSize: '0.68rem' }}
                            />
                            <Typography variant='caption' noWrap sx={{ fontWeight: FONT_WEIGHTS.medium }}>
                              หัวหน้าแผนก: {dept.headTeacher.name}
                            </Typography>
                          </Stack>
                        ) : (
                          <Typography variant='caption' color='text.disabled'>
                            ยังไม่ระบุหัวหน้าแผนก
                          </Typography>
                        )}
                      </Box>

                      {levels.length > 0 && (
                        <Box sx={{ pl: 1.5, ml: 0.5, borderLeft: (theme) => `1px solid ${theme.palette.divider}` }}>
                          <Stack spacing={0.75}>
                            {levels.map((level) => (
                              <Stack
                                key={level.levelName}
                                direction='row'
                                sx={{ alignItems: 'center', justifyContent: 'space-between', pl: 1.5, position: 'relative' }}
                              >
                                <Box
                                  aria-hidden='true'
                                  sx={(theme) => ({
                                    position: 'absolute',
                                    left: -6,
                                    top: '50%',
                                    width: 10,
                                    height: '1px',
                                    bgcolor: theme.palette.divider,
                                  })}
                                />
                                <Typography variant='caption' sx={{ fontWeight: FONT_WEIGHTS.medium }}>
                                  {level.levelName}
                                </Typography>
                                <Typography variant='caption' color='text.secondary' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                                  {level.classroomCount} ห้อง นักเรียน {level.studentCount} คน
                                </Typography>
                              </Stack>
                            ))}
                          </Stack>
                        </Box>
                      )}
                    </Box>
                  );
                })}
              </Box>
            </Stack>
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ borderTop: 1, borderColor: 'divider', px: 5, py: 3 }}>
        <Button id='college-org-chart-done-btn' variant='outlined' color='inherit' onClick={onClose}>
          ปิด
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CollegeOrgChartDialog;
