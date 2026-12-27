import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';

interface ImportErrorListProps {
  errors: { row: number; message: string }[];
  maxHeight: number;
}

/** รายการแถวใน Excel ที่นำเข้าไม่สำเร็จ ใช้ร่วมกันในผลการนำเข้านักเรียนและครู */
const ImportErrorList = ({ errors, maxHeight }: ImportErrorListProps) => {
  if (errors.length === 0) return null;

  return (
    <Box>
      <Typography variant='subtitle2' sx={{ mb: 2 }}>
        รายการที่นำเข้าไม่สำเร็จ
      </Typography>
      <Box
        sx={{
          maxHeight,
          overflowY: 'auto',
          border: (theme) => `1px solid ${theme.palette.divider}`,
          borderRadius: 1,
        }}
      >
        <List disablePadding dense>
          {errors.map((error) => (
            <ListItem key={`${error.row}-${error.message}`} divider>
              <ListItemText primary={`แถว ${error.row}`} secondary={error.message} />
            </ListItem>
          ))}
        </List>
      </Box>
    </Box>
  );
};

export default ImportErrorList;
