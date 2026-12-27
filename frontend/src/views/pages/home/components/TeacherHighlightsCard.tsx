'use client';

import CustomAvatar from '@/@core/components/mui/avatar';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import type { TeacherActivityDetail } from '@/hooks/queries/useStatistics';
import { formatCount, formatDisplayDate } from '../admin-home.utils';
import { MedalOutline } from '@/@core/components/icon/lucide';

interface TeacherHighlightsCardProps {
  teachers: TeacherActivityDetail[];
}

const TeacherHighlightsCard = ({ teachers }: TeacherHighlightsCardProps) => {
  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader
        title='ครูที่เช็คชื่อมากที่สุด'
        avatar={
          <CustomAvatar aria-hidden variant='rounded' color='warning'>
            <MedalOutline />
          </CustomAvatar>
        }
        sx={{ px: { xs: 4, sm: 6 } }}
        slotProps={{ title: { variant: 'h6', component: 'h2' } }}
      />
      {teachers.length > 0 ? (
        <List disablePadding sx={{ pb: 2 }}>
          {teachers.map((teacher) => (
            <ListItem key={teacher.teacherDbId} sx={{ px: { xs: 4, sm: 6 }, gap: 4 }}>
              <ListItemText primary={teacher.teacherName} secondary={teacher.department || 'ไม่ระบุแผนก'} />
              <ListItemText
                primary={`${formatCount(teacher.checkInCount)} ครั้ง`}
                secondary={`ล่าสุด ${formatDisplayDate(teacher.lastCheckInDate)}`}
                sx={{ flex: '0 0 auto', textAlign: 'right' }}
              />
            </ListItem>
          ))}
        </List>
      ) : (
        <CardContent sx={{ pt: 0 }}>
          <Typography variant='body2'>ยังไม่มีครูเช็คชื่อในช่วงวันที่นี้</Typography>
        </CardContent>
      )}
    </Card>
  );
};

export default TeacherHighlightsCard;
