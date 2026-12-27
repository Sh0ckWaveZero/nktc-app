'use client';

import { Card, CardContent, Box, Typography, Button } from '@mui/material';
import { useMediaQuery, useTheme } from '@mui/material';
import { useMemo } from 'react';
import RenderAvatar from '@/@core/components/avatar';

interface GoodnessStudentCardProps {
  student: any;
  onDetailClick: (info: any) => void;
}

const GoodnessStudentCard = ({ student, onDetailClick }: GoodnessStudentCardProps) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const isSmallMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Responsive configuration
  const responsiveConfig = {
    isMobile,
    isSmallMobile,
    cardPadding: isMobile ? 2 : 3,
    buttonSize: 'small' as 'small' | 'medium',
    buttonFontSize: isMobile ? '0.8rem' : '0.875rem',
  };

  // Cache student info to avoid recalculating on every render
  const studentInfo = useMemo(() => {
    // Get student name
    const getStudentName = () => {
      if (student.title && student.firstName) {
        return `${student.title}${student.firstName}`;
      }
      if (student.account) {
        const { title = '', firstName = '', lastName = '' } = student.account;
        return `${title}${firstName} ${lastName}`.trim();
      }
      if (student.fullName) {
        return `${student.title || ''}${student.fullName}`;
      }
      return 'ไม่ระบุชื่อ';
    };

    // Get student ID
    const getStudentId = () => {
      return student.studentId || student.id || '';
    };

    // Get classroom name
    const getClassroomName = () => {
      return student.name || student.classroomName || student.classroom?.name || 'ไม่ระบุ';
    };

    // Get score
    const getScore = () => {
      return student.goodnessScore || student.score || 0;
    };

    return {
      name: getStudentName(),
      id: getStudentId(),
      classroom: getClassroomName(),
      score: getScore(),
    };
  }, [student]);

  return (
    <Card
      id={`goodness-student-card-${student.id || student.studentId}`}
      sx={{
        mb: responsiveConfig.isSmallMobile ? 1 : 1.5,
      }}
    >
      <CardContent
        sx={{
          p: responsiveConfig.cardPadding,
          pb: responsiveConfig.isMobile ? 2 : 2.5,
          '&.MuiCardContent-root': {
            paddingBottom: responsiveConfig.isMobile ? '16px' : '20px',
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <RenderAvatar row={student} />
          <Box sx={{ ml: responsiveConfig.isMobile ? 1.5 : 2, flex: 1 }}>
            <Typography
              id={`goodness-student-name-${student.id || student.studentId}`}
              variant={responsiveConfig.isMobile ? 'subtitle1' : 'h6'}
              sx={{ fontWeight: 600 }}
            >
              {studentInfo.name}
            </Typography>
            <Typography
              id={`goodness-student-id-${student.id || student.studentId}`}
              variant='body2'
              sx={{
                color: 'text.secondary',
              }}
            >
              @{studentInfo.id}
            </Typography>
            <Typography
              id={`goodness-student-class-${student.id || student.studentId}`}
              variant='body2'
              sx={{
                color: 'text.secondary',
              }}
            >
              {studentInfo.classroom}
            </Typography>
          </Box>
          <Typography
            id={`goodness-student-score-${student.id || student.studentId}`}
            variant='body2'
            sx={{ flexShrink: 0, fontWeight: 500 }}
          >
            {studentInfo.score} คะแนน
          </Typography>
        </Box>

        <Box
          id={`goodness-student-actions-${student.id || student.id}`}
          sx={{
            display: 'flex',
            gap: 1,
            width: '100%',
          }}
        >
          <Button
            id={`goodness-student-detail-btn-${student.id || student.studentId}`}
            variant='outlined'
            size={responsiveConfig.buttonSize}
            onClick={() => {
              // Pass the entire student object as it contains the goodness record with student data
              onDetailClick(student);
            }}
            fullWidth
            sx={{
              fontSize: responsiveConfig.buttonFontSize,
              fontWeight: 500,
            }}
          >
            ดูรายละเอียด
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default GoodnessStudentCard;
