'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import Step from '@mui/material/Step';
import StepButton from '@mui/material/StepButton';
import Stepper from '@mui/material/Stepper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import ChevronDown from 'mdi-material-ui/ChevronDown';
import ChevronLeft from 'mdi-material-ui/ChevronLeft';
import ChevronRight from 'mdi-material-ui/ChevronRight';
import ChevronUp from 'mdi-material-ui/ChevronUp';
import { GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import { toast } from 'react-toastify';

import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';
import AppListDataGrid from '@/@core/components/data-grid/AppListDataGrid';
import { getAdvisorClassroomIds } from '@/utils/advisor-classrooms';
import { sortStudentsByStudentId } from '@/utils/student-sort';
import { useAuth } from '@/hooks/useAuth';
import {
  type TeacherVisitStudentRow,
  useTeacherVisitStudents,
  useAddSdqAssessment,
} from '@/hooks/queries/useVisits';

import {
  SDQ_QUESTIONS,
  SDQ_ANSWER_OPTIONS,
  SDQ_SUBSCALE_ORDER,
  SDQ_SUBSCALES,
  SDQ_CLASSIFICATION_INFO,
} from './sdq-constants';
import type { SdqSubscaleKey, SdqClassification } from './sdq-constants';
import {
  calculateSdqResult,
  buildSdqRecord,
  countAnswered,
  rebuildResultFromRecord,
} from './sdq-scoring';
import type { SdqAnswers, SdqAssessmentResult, SdqAssessmentRecord } from './sdq-scoring';

/* ─────────────────────── constants ─────────────────────── */

const TOTAL_QUESTIONS = 25;

/* ─────────────────────── helpers ─────────────────────── */

const getSubscaleQuestions = (subscaleKey: SdqSubscaleKey) => {
  return SDQ_QUESTIONS.filter((q) => q.subscale === subscaleKey);
};

const CLASSIFICATION_CHIP_COLOR = { borderline: 'warning', abnormal: 'error' } as const;

const ClassificationLabel = ({ classification, label }: { classification: SdqClassification; label?: string }) => {
  const text = label ?? SDQ_CLASSIFICATION_INFO[classification].label;

  return classification === 'normal' ? (
    <Typography variant='body2'>{text}</Typography>
  ) : (
    <Chip size='small' color={CLASSIFICATION_CHIP_COLOR[classification]} label={text} sx={{ color: 'common.black' }} />
  );
};

const getSubscaleLabel = (subscaleKey: SdqSubscaleKey, classification: SdqClassification): string => {
  if (subscaleKey === 'prosocial') {
    return classification === 'normal' ? 'มีจุดแข็ง' : 'ไม่มีจุดแข็ง';
  }

  return SDQ_CLASSIFICATION_INFO[classification].label;
};

/* ─────────────────────── Question Card ─────────────────────── */

interface QuestionCardProps {
  questionNumber: number;
  questionText: string;
  selectedValue: number | undefined;
  onSelect: (questionNumber: number, value: number) => void;
}

const QuestionCard = ({ questionNumber, questionText, selectedValue, onSelect }: QuestionCardProps) => (
  <Card id={`sdq-question-card-${questionNumber}`}>
    <CardContent>
      <Stack id={`sdq-question-label-${questionNumber}`} direction='row' spacing={2} sx={{ mb: 2 }}>
        <Typography>{questionNumber}.</Typography>
        <Typography>{questionText}</Typography>
      </Stack>

      <RadioGroup
        id={`sdq-question-options-${questionNumber}`}
        aria-labelledby={`sdq-question-label-${questionNumber}`}
        row
        value={selectedValue ?? ''}
        onChange={(_, val) => onSelect(questionNumber, Number(val))}
        sx={{ columnGap: 4 }}
      >
        {SDQ_ANSWER_OPTIONS.map((option) => (
          <FormControlLabel
            key={option.value}
            value={option.value}
            control={<Radio id={`sdq-question-${questionNumber}-option-${option.value}`} size='small' />}
            label={option.label}
          />
        ))}
      </RadioGroup>
    </CardContent>
  </Card>
);

/* ─────────────────────── Subscale Result Card ─────────────────────── */

interface SubscaleResultCardProps {
  subscaleKey: SdqSubscaleKey;
  score: number;
  classification: SdqClassification;
}

const SubscaleResultCard = ({ subscaleKey, score, classification }: SubscaleResultCardProps) => (
  <Card id={`sdq-subscale-result-${subscaleKey}`} sx={{ height: '100%' }}>
    <CardContent>
      <Typography variant='body2'>{SDQ_SUBSCALES[subscaleKey].nameTh}</Typography>
      <Typography variant='h5' sx={{ my: 1 }}>
        {score}/10
      </Typography>
      <ClassificationLabel classification={classification} label={getSubscaleLabel(subscaleKey, classification)} />
    </CardContent>
  </Card>
);

/* ─────────────────────── History Dialog ─────────────────────── */

interface HistoryDialogProps {
  open: boolean;
  onClose: () => void;
  records: SdqAssessmentRecord[];
  studentName: string;
}

const HistoryDialog = ({ open, onClose, records, studentName }: HistoryDialogProps) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!open) {
      setExpandedIndex(null);
    }
  }, [open]);

  return (
    <Dialog
      id='sdq-history-dialog'
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth='md'
      aria-labelledby='sdq-history-dialog-title'
    >
      <DialogTitle id='sdq-history-dialog-title'>
        ประวัติการประเมิน SDQ ของ {studentName}
      </DialogTitle>
      <DialogContent dividers>
        {records.length === 0 ? (
          <Alert severity='info' id='sdq-history-empty-alert'>
            ยังไม่มีประวัติการประเมิน SDQ สำหรับนักเรียนคนนี้
          </Alert>
        ) : (
          <Stack spacing={2}>
            {records.map((record, index) => {
              const result = rebuildResultFromRecord(record);
              const isExpanded = expandedIndex === index;

              return (
                <Card
                  key={`history-${index}-${record.assessmentDate}`}
                  id={`sdq-history-card-${index}`}
                  variant='outlined'
                >
                  <CardActionArea
                    id={`sdq-history-toggle-${index}`}
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedIndex(isExpanded ? null : index)}
                    sx={{ p: 4 }}
                  >
                    <Stack direction='row' spacing={3} sx={{ alignItems: 'center' }}>
                      <Typography sx={{ flex: 1 }}>
                        {new Date(record.assessmentDate).toLocaleDateString('th-TH', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </Typography>
                      <ClassificationLabel classification={result.totalClassification} />
                      <Typography sx={{ fontWeight: 500 }}>{result.totalDifficulty}/40</Typography>
                      {isExpanded ? <ChevronUp /> : <ChevronDown />}
                    </Stack>
                  </CardActionArea>

                  <Collapse in={isExpanded} timeout='auto'>
                    <Grid container spacing={3} sx={{ px: 4, pb: 4 }}>
                      {SDQ_SUBSCALE_ORDER.map((key) => {
                        const { score, classification } = result.subscales[key];

                        return (
                          <Grid key={key} size={{ xs: 6, sm: 4, md: 2.4 }}>
                            <Typography variant='caption'>{SDQ_SUBSCALES[key].nameTh}</Typography>
                            <Typography sx={{ fontWeight: 500 }}>{score}/10</Typography>
                            <ClassificationLabel
                              classification={classification}
                              label={getSubscaleLabel(key, classification)}
                            />
                          </Grid>
                        );
                      })}
                    </Grid>
                  </Collapse>
                </Card>
              );
            })}
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button id='sdq-history-close-button' variant='outlined' onClick={onClose}>
          ปิด
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const getLatestSdqRecord = (row: TeacherVisitStudentRow): SdqAssessmentRecord | null => {
  if (!row.visitDetail) {
    return null;
  }

  const detail = row.visitDetail as Record<string, unknown>;

  if (!detail.sdqAssessments || !Array.isArray(detail.sdqAssessments) || detail.sdqAssessments.length === 0) {
    return null;
  }

  // ตัวล่าสุดคือตัวสุดท้ายในอาร์เรย์
  return detail.sdqAssessments[detail.sdqAssessments.length - 1] as SdqAssessmentRecord;
};

const SdqLatestResult = ({ row }: { row: TeacherVisitStudentRow }) => {
  const latestRecord = getLatestSdqRecord(row);

  if (!latestRecord) {
    return <Typography variant='body2'>ยังไม่ได้ประเมิน</Typography>;
  }

  return (
    <Stack direction='row' spacing={2} sx={{ alignItems: 'center' }}>
      <ClassificationLabel classification={latestRecord.classifications.totalDifficulty} />
      <Typography variant='body2'>{latestRecord.scores.totalDifficulty} คะแนน</Typography>
    </Stack>
  );
};

/* ─────────────────────── Main Page ─────────────────────── */

const SdqAssessmentPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, loading, isInitialized } = useAuth();
  const isTeacher = user?.role?.toLowerCase() === 'teacher';

  /* ─── state ─── */
  const [selectedStudent, setSelectedStudent] = useState<TeacherVisitStudentRow | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [answers, setAnswers] = useState<SdqAnswers>({});
  const [result, setResult] = useState<SdqAssessmentResult | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [selectedClassroomId, setSelectedClassroomId] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState('');
  const [historyStudent, setHistoryStudent] = useState<TeacherVisitStudentRow | null>(null);

  /* ─── queries ─── */
  const advisorClassroomIds = useMemo(
    () => getAdvisorClassroomIds(user),
    [user?.teacherOnClassroom, user?.teacher?.classrooms],
  );

  const hasAdvisorClassrooms = advisorClassroomIds.length > 0;

  const {
    data: students = [],
    isLoading: isStudentsLoading,
    isFetching: isStudentsFetching,
  } = useTeacherVisitStudents(undefined, {
    enabled: Boolean(isInitialized && !loading && isTeacher),
    advisorClassroomIds,
  });
  const hasAdvisorStudentScope = hasAdvisorClassrooms || students.length > 0;
  const showNoAdvisorScopeAlert = Boolean(
    isInitialized && !loading && isTeacher && !isStudentsLoading && !isStudentsFetching && !hasAdvisorStudentScope,
  );

  const addSdqAssessment = useAddSdqAssessment();

  /* ─── derived ─── */
  const answeredCount = useMemo(() => countAnswered(answers), [answers]);
  const isComplete = answeredCount === TOTAL_QUESTIONS;
  const progress = (answeredCount / TOTAL_QUESTIONS) * 100;

  const existingSdqRecords: SdqAssessmentRecord[] = useMemo(() => {
    if (!selectedStudent?.visitDetail) {
      return [];
    }

    const detail = selectedStudent.visitDetail as Record<string, unknown>;

    if (!detail.sdqAssessments || !Array.isArray(detail.sdqAssessments)) {
      return [];
    }

    return detail.sdqAssessments as SdqAssessmentRecord[];
  }, [selectedStudent]);

  const classroomOptions = useMemo(() => {
    const classroomMap = new Map<string, { id: string; name: string }>();

    students.forEach((student) => {
      if (student.classroomId && !classroomMap.has(student.classroomId)) {
        classroomMap.set(student.classroomId, {
          id: student.classroomId,
          name: student.classroomName,
        });
      }
    });

    return Array.from(classroomMap.values()).sort((left, right) => left.name.localeCompare(right.name, 'th'));
  }, [students]);

  const filteredRows = useMemo(() => {
    const normalizedSearch = searchValue.trim().toLowerCase();
    const sorted = sortStudentsByStudentId(students);

    return sorted.filter((row) => {
      const matchesClassroom = selectedClassroomId ? row.classroomId === selectedClassroomId : true;
      const matchesSearch =
        !normalizedSearch ||
        [row.studentId, row.fullName, row.classroomName].some((value) =>
          value?.toLowerCase().includes(normalizedSearch),
        );

      return matchesClassroom && matchesSearch;
    });
  }, [students, searchValue, selectedClassroomId]);

  const handleSelectStudent = useCallback((student: TeacherVisitStudentRow | null) => {
    setSelectedStudent(student);
    setAnswers({});
    setResult(null);
    setActiveStep(0);
  }, []);

  const columns = useMemo<GridColDef<TeacherVisitStudentRow>[]>(
    () => [
      {
        flex: 0.15,
        minWidth: 130,
        field: 'studentId',
        headerName: 'รหัสนักเรียน',
        sortable: false,
      },
      {
        flex: 0.28,
        minWidth: 220,
        field: 'fullName',
        headerName: 'ชื่อ-นามสกุล',
        sortable: false,
        renderCell: ({ row }: GridRenderCellParams<TeacherVisitStudentRow>) => (
          <Typography noWrap variant='body2' sx={{ fontWeight: 500, color: 'text.primary' }}>
            {row.fullName}
          </Typography>
        ),
      },
      {
        flex: 0.2,
        minWidth: 150,
        field: 'classroomName',
        headerName: 'ห้องเรียน',
        sortable: false,
      },
      {
        flex: 0.22,
        minWidth: 180,
        field: 'sdqStatus',
        headerName: 'ผลประเมิน SDQ ล่าสุด',
        sortable: false,
        renderCell: ({ row }: GridRenderCellParams<TeacherVisitStudentRow>) => <SdqLatestResult row={row} />,
      },
      {
        flex: 0.15,
        minWidth: 200,
        field: 'actions',
        headerName: 'การทำรายการ',
        sortable: false,
        align: 'center',
        headerAlign: 'center',
        renderCell: ({ row }: GridRenderCellParams<TeacherVisitStudentRow>) => {
          const latestRecord = getLatestSdqRecord(row);
          const hasRecord = Boolean(latestRecord);

          return (
            <Stack direction='row' spacing={1} sx={{ width: '100%', py: 1, justifyContent: 'center' }}>
              {hasRecord && (
                <Button
                  id={`sdq-history-row-button-${row.id}`}
                  variant='text'
                  size='small'
                  onClick={() => setHistoryStudent(row)}
                >
                  ประวัติ
                </Button>
              )}
              <Button
                id={`sdq-assess-row-button-${row.id}`}
                variant='outlined'
                size='small'
                onClick={() => handleSelectStudent(row)}
              >
                {hasRecord ? 'ประเมินใหม่' : 'เริ่มประเมิน'}
              </Button>
            </Stack>
          );
        },
      },
    ],
    [handleSelectStudent],
  );

  const handleAnswer = useCallback((questionNumber: number, value: number) => {
    setAnswers((prev) => ({ ...prev, [questionNumber]: value }));
  }, []);

  const handleNext = () => {
    if (activeStep < SDQ_SUBSCALE_ORDER.length - 1) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep((prev) => prev - 1);
    }
  };

  const handleCalculate = () => {
    if (!isComplete) {
      toast.error('กรุณาตอบคำถามให้ครบทุกข้อ');

      return;
    }

    const assessmentResult = calculateSdqResult(answers);
    setResult(assessmentResult);
    setIsSaved(false);
    setActiveStep(SDQ_SUBSCALE_ORDER.length);
  };

  const handleSave = async () => {
    if (!selectedStudent || !result || !user) {
      return;
    }

    setIsSaving(true);

    try {
      const userId = ((user as Record<string, unknown>).id as string) ?? '';
      const record = buildSdqRecord(answers, result, userId);
      await addSdqAssessment.mutateAsync({ studentKey: selectedStudent.studentKey, assessment: record });
      setIsSaved(true);

      toast.success('บันทึกผลประเมิน SDQ สำเร็จ');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการบันทึก';
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setResult(null);
    setActiveStep(0);
  };

  /* ─── current step questions ─── */
  const currentSubscaleKey = activeStep < SDQ_SUBSCALE_ORDER.length ? SDQ_SUBSCALE_ORDER[activeStep] : null;
  const currentQuestions = currentSubscaleKey ? getSubscaleQuestions(currentSubscaleKey) : [];
  const currentSubscaleInfo = currentSubscaleKey ? SDQ_SUBSCALES[currentSubscaleKey] : null;

  /* ─── render ─── */
  if (showNoAdvisorScopeAlert) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity='warning' id='sdq-no-classroom-alert'>
          ยังไม่พบห้องที่คุณเป็นครูที่ปรึกษา หรือยังไม่มีรายชื่อนักเรียนในห้องที่ดูแล
          กรุณาตรวจสอบการตั้งค่าครูที่ปรึกษาและข้อมูลนักเรียนอีกครั้ง
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
      {/* ───── Header ───── */}
      <Box sx={{ mb: 4 }}>
        <Typography variant='h5'>แบบประเมินคัดกรอง SDQ</Typography>
        <Typography variant='body2'>ฉบับครูประเมินนักเรียน กรมสุขภาพจิต</Typography>
      </Box>

      {/* ───── Student Selection or Selected Details ───── */}
      {!selectedStudent ? (
        <Card>
          <CardContent>
            <Grid container spacing={2.5} sx={{ mb: 3 }}>
              <Grid size={{ xs: 12, md: 4 }}>
                <Autocomplete
                  id='sdq-classroom-filter'
                  options={classroomOptions}
                  value={classroomOptions.find((option) => option.id === selectedClassroomId) ?? null}
                  onChange={(_, newValue) => setSelectedClassroomId(newValue?.id ?? null)}
                  getOptionLabel={(option) => option.name}
                  isOptionEqualToValue={(option, value) => option.id === value.id}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      id='sdq-classroom-input'
                      label='กรองตามห้องเรียน'
                      placeholder='เลือกห้องเรียน'
                      size='small'
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 8 }}>
                <TextField
                  id='sdq-search-input'
                  fullWidth
                  label='ค้นหานักเรียน'
                  placeholder='ค้นหาจากรหัสนักเรียน หรือ ชื่อ-นามสกุล...'
                  size='small'
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                />
              </Grid>
            </Grid>

            <Box id='sdq-student-datagrid-container' sx={{ pb: 1 }}>
              <AppListDataGrid
                autoHeight
                rows={filteredRows}
                columns={columns as GridColDef[]}
                loading={loading || isStudentsLoading}
                disableRowSelectionOnClick
                disableColumnMenu
                getRowHeight={() => 'auto'}
                pageSizeOptions={[10, 25, 50]}
                initialState={{
                  pagination: {
                    paginationModel: { pageSize: 10, page: 0 },
                  },
                }}
                localeText={{
                  ...THAI_GRID_PAGINATION,
                  noRowsLabel: 'ไม่พบข้อมูลนักเรียน',
                }}
                sx={{
                  '& .MuiDataGrid-main': {
                    minHeight: 350,
                  },
                  '& .MuiDataGrid-cell': {
                    px: { xs: 1.5, md: 2.5 },
                    py: 1.5,
                  },
                  '& .MuiDataGrid-columnHeader': {
                    px: { xs: 1.5, md: 2.5 },
                  },
                }}
              />
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={3}
              sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between' }}
            >
              <Box>
                <Typography variant='h6'>{selectedStudent.fullName}</Typography>
                <Stack direction='row' useFlexGap sx={{ flexWrap: 'wrap', columnGap: 3 }}>
                  <Typography variant='body2'>รหัสนักเรียน {selectedStudent.studentId}</Typography>
                  <Typography variant='body2'>{selectedStudent.classroomName}</Typography>
                </Stack>
              </Box>

              <Stack direction='row' spacing={1.5}>
                {existingSdqRecords.length > 0 ? (
                  <Button
                    id='sdq-view-history-button'
                    variant='text'
                    size='small'
                    onClick={() => setHistoryStudent(selectedStudent)}
                  >
                    ดูประวัติประเมิน {existingSdqRecords.length} ครั้ง
                  </Button>
                ) : null}
                <Button
                  id='sdq-back-to-list-button'
                  variant='outlined'
                  size='small'
                  onClick={() => handleSelectStudent(null)}
                >
                  ย้อนกลับไปหน้ารายชื่อ
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* ───── Assessment Area ───── */}
      {selectedStudent ? (
        result ? (
          /* ═══════ RESULTS ═══════ */
          <Box>
            <Card sx={{ mb: 4 }}>
              <CardContent>
                <Typography variant='body2'>ผลคะแนนรวมพฤติกรรมที่เป็นปัญหา</Typography>
                <Stack direction='row' spacing={3} sx={{ alignItems: 'center', my: 1 }}>
                  <Typography variant='h4'>{result.totalDifficulty}/40</Typography>
                  <ClassificationLabel classification={result.totalClassification} />
                </Stack>
                <Typography>{SDQ_CLASSIFICATION_INFO[result.totalClassification].description}</Typography>
              </CardContent>
            </Card>

            <Grid container spacing={3} sx={{ mb: 4 }}>
              {SDQ_SUBSCALE_ORDER.map((key) => (
                <Grid key={key} size={{ xs: 12, sm: 6, md: 2.4 }}>
                  <SubscaleResultCard
                    subscaleKey={key}
                    score={result.subscales[key].score}
                    classification={result.subscales[key].classification}
                  />
                </Grid>
              ))}
            </Grid>

            <Card sx={{ mb: 4 }}>
              <CardContent>
                <Typography variant='h6'>คำแนะนำ</Typography>
                <Box component='ul' sx={{ m: 0, mt: 2, pl: 5 }}>
                  {result.recommendations.map((rec) => (
                    <Typography key={rec} component='li' sx={{ mb: 1 }}>
                      {rec}
                    </Typography>
                  ))}
                </Box>
              </CardContent>
            </Card>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'flex-end' }}>
              <Button id='sdq-reset-button' variant='outlined' onClick={handleReset}>
                ประเมินใหม่
              </Button>
              <Button
                id='sdq-save-result-button'
                variant='contained'
                onClick={handleSave}
                disabled={isSaving || isSaved}
                startIcon={isSaving ? <CircularProgress size={16} color='inherit' /> : undefined}
              >
                {isSaving ? 'กำลังบันทึก...' : isSaved ? 'บันทึกแล้ว' : 'บันทึกผลประเมิน'}
              </Button>
            </Stack>
          </Box>
        ) : (
          /* ═══════ QUESTIONNAIRE ═══════ */
          <Box>
            <Card sx={{ mb: 4 }}>
              <CardContent>
                <Typography variant='body2' sx={{ mb: 2 }}>
                  ตอบแล้ว {answeredCount} จาก {TOTAL_QUESTIONS} ข้อ
                </Typography>
                <LinearProgress
                  id='sdq-progress'
                  aria-label='จำนวนข้อที่ตอบแล้ว'
                  variant='determinate'
                  value={progress}
                />
              </CardContent>
            </Card>

            <Grid container spacing={4}>
              {/* Stepper sidebar */}
              {!isMobile ? (
                <Grid size={{ md: 3 }}>
                  <Card sx={{ position: 'sticky', top: 80 }}>
                    <CardContent>
                      <Stepper
                        nonLinear
                        activeStep={activeStep}
                        orientation='vertical'
                        sx={{ '& .MuiStepLabel-label.MuiStepLabel-label': { fontWeight: 400 } }}
                      >
                        {SDQ_SUBSCALE_ORDER.map((key, index) => {
                          const stepQuestions = getSubscaleQuestions(key);
                          const stepAnswered = stepQuestions.filter((q) => answers[q.number] !== undefined).length;

                          return (
                            <Step key={key} completed={stepAnswered === stepQuestions.length}>
                              <StepButton
                                id={`sdq-step-button-${key}`}
                                onClick={() => setActiveStep(index)}
                                optional={
                                  <Typography variant='caption'>
                                    {stepAnswered}/{stepQuestions.length}
                                  </Typography>
                                }
                              >
                                {SDQ_SUBSCALES[key].nameTh}
                              </StepButton>
                            </Step>
                          );
                        })}
                      </Stepper>
                    </CardContent>
                  </Card>
                </Grid>
              ) : null}

              {/* Questions area */}
              <Grid size={{ xs: 12, md: 9 }}>
                {/* Mobile step selector */}
                {isMobile ? (
                  <Stack direction='row' useFlexGap spacing={1} sx={{ mb: 3, flexWrap: 'wrap' }}>
                    {SDQ_SUBSCALE_ORDER.map((key, index) => {
                      const stepQuestions = getSubscaleQuestions(key);
                      const stepAnswered = stepQuestions.filter((q) => answers[q.number] !== undefined).length;

                      return (
                        <Chip
                          key={key}
                          id={`sdq-step-chip-${key}`}
                          label={`${SDQ_SUBSCALES[key].nameTh} ${stepAnswered}/${stepQuestions.length}`}
                          variant={activeStep === index ? 'filled' : 'outlined'}
                          color={activeStep === index ? 'primary' : 'default'}
                          onClick={() => setActiveStep(index)}
                        />
                      );
                    })}
                  </Stack>
                ) : null}

                {currentSubscaleInfo ? (
                  <Typography variant='h6' sx={{ mb: 3 }}>
                    ด้านที่ {activeStep + 1}: {currentSubscaleInfo.nameTh}
                  </Typography>
                ) : null}

                <Stack spacing={3}>
                  {currentQuestions.map((question) => (
                    <QuestionCard
                      key={question.number}
                      questionNumber={question.number}
                      questionText={question.text}
                      selectedValue={answers[question.number]}
                      onSelect={handleAnswer}
                    />
                  ))}
                </Stack>

                {/* Navigation buttons */}
                <Stack direction='row' sx={{ justifyContent: 'space-between', mt: 4, gap: 2 }}>
                  <Button
                    id='sdq-step-back-button'
                    variant='outlined'
                    onClick={handleBack}
                    disabled={activeStep === 0}
                    startIcon={<ChevronLeft />}
                  >
                    ย้อนกลับ
                  </Button>

                  {activeStep < SDQ_SUBSCALE_ORDER.length - 1 ? (
                    <Button
                      id='sdq-step-next-button'
                      variant='contained'
                      onClick={handleNext}
                      endIcon={<ChevronRight />}
                    >
                      ถัดไป
                    </Button>
                  ) : (
                    <Button
                      id='sdq-calculate-button'
                      variant='contained'
                      onClick={handleCalculate}
                      disabled={!isComplete}
                    >
                      ดูผลประเมิน
                    </Button>
                  )}
                </Stack>
              </Grid>
            </Grid>
          </Box>
        )
      ) : null}

      {/* History Dialog */}
      <HistoryDialog
        open={Boolean(historyStudent)}
        onClose={() => setHistoryStudent(null)}
        records={
          historyStudent
            ? (((historyStudent.visitDetail as Record<string, unknown>)?.sdqAssessments as SdqAssessmentRecord[]) ?? [])
            : []
        }
        studentName={historyStudent?.fullName ?? ''}
      />
    </Box>
  );
};

export default SdqAssessmentPage;
