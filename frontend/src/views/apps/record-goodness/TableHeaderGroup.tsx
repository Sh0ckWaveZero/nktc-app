import { Button, FormControl } from '@mui/material';
import Grid from '@mui/material/Grid';

import { isEmpty } from '@/@core/utils/utils';
import React from 'react';

interface TableHeaderProps {
  onOpenClassroom: () => void;
  onOpenGoodnessDetail: () => void;
  onOpenSelectStudents: () => void;
  students: any;
}

const TableHeaderGroup = (props: TableHeaderProps) => {
  // ** Props
  const { onOpenClassroom, onOpenGoodnessDetail, onOpenSelectStudents, students } = props;

  return (
    <React.Fragment>
      <Grid
        container
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Grid
          size={{
            xs: 12,
            sm: 6,
          }}
        >
          <Grid
            container
            spacing={2}
            sx={{
              p: { xs: 2.5, sm: 3 },
              alignItems: 'center',
              justifyContent: 'flex-start',
            }}
          >
            <Grid
              size={{
                xs: 12,
                sm: 4,
              }}
            >
              <FormControl fullWidth>
                <Button
                  fullWidth
                  size='large'
                  id='record-group-add-students-button'
                  variant='outlined'
                  sx={{ fontSize: 16, fontWeight: 500, minHeight: { xs: 44, sm: 40 }, height: 'auto' }}
                  onClick={onOpenSelectStudents}
                >
                  เพิ่มชื่อ
                </Button>
              </FormControl>
            </Grid>
            <Grid
              size={{
                xs: 12,
                sm: 4,
              }}
            >
              <FormControl fullWidth>
                <Button
                  fullWidth
                  size='large'
                  id='record-group-add-classroom-button'
                  variant='outlined'
                  sx={{ fontSize: 16, fontWeight: 500, minHeight: { xs: 44, sm: 40 }, height: 'auto' }}
                  onClick={onOpenClassroom}
                >
                  เพิ่มชั้นเรียน
                </Button>
              </FormControl>
            </Grid>
          </Grid>
        </Grid>
        <Grid
          size={{
            xs: 12,
            sm: 6,
          }}
        >
          <Grid
            container
            sx={{
              p: { xs: 2.5, sm: 3 },
              alignItems: 'center',
              justifyContent: 'flex-end',
            }}
          >
            <Grid
              size={{
                xs: 12,
                sm: 5,
              }}
            >
              <FormControl fullWidth>
                <Button
                  fullWidth
                  size='large'
                  id='record-group-add-detail-button'
                  variant='contained'
                  sx={{ fontSize: 16, fontWeight: 500, minHeight: { xs: 44, sm: 40 }, height: 'auto' }}
                  disabled={isEmpty(students)}
                  onClick={onOpenGoodnessDetail}
                >
                  เพิ่มรายละเอียด
                </Button>
              </FormControl>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </React.Fragment>
  );
};

export default TableHeaderGroup;
