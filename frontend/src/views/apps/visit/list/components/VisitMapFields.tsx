import { useState } from 'react';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import type { VisitMapData } from '@/hooks/queries/useVisits';
import VisitSectionTitle from '@/views/apps/visit/list/components/VisitSectionTitle';
import type { VisitFormValues } from '@/views/apps/visit/list/visit-form';
import { buildGoogleMapsEmbedUrl, buildVisitMapPayload, GOOGLE_MAPS_URL } from '@/views/apps/visit/list/visit-map';
import { Close } from '@/@core/components/icon/lucide';

type ParsedMap = NonNullable<ReturnType<typeof buildVisitMapPayload>>;

interface VisitMapFieldsProps {
  form: UseFormReturn<VisitFormValues>;
  initialMapData: VisitMapData | null;
  mapError: string;
  onMapErrorChange: (message: string) => void;
}

const VisitMapFields = ({ form, initialMapData, mapError, onMapErrorChange }: VisitMapFieldsProps) => {
  const [mapPreview, setMapPreview] = useState<VisitMapData | null>(initialMapData);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const mapInput = useWatch({ control: form.control, name: 'mapInput' });
  const mapInputReg = form.register('mapInput');
  const mapEmbedUrl = buildGoogleMapsEmbedUrl(mapPreview);

  const parseMapInput = (value: string) => {
    const [placeLabel, landmark, travelNote] = form.getValues(['mapPlaceLabel', 'mapLandmark', 'mapTravelNote']);
    return buildVisitMapPayload(value, placeLabel, landmark, travelNote);
  };

  const applyParsedMap = ({ visitMap, mapData }: ParsedMap) => {
    form.setValue('mapInput', visitMap);
    setMapPreview(mapData);
    setIsPreviewOpen(true);
    onMapErrorChange('');
  };

  const clearPreview = () => {
    setMapPreview(null);
    setIsPreviewOpen(false);
    onMapErrorChange('');
  };

  const handleOpenGoogleMaps = () => {
    const targetUrl = mapPreview?.googleMapsUrl || mapInput.trim() || GOOGLE_MAPS_URL;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <Box
      id='visit-record-map-section'
      sx={{
        borderRadius: 'var(--shape-surface, 8px)',
        bgcolor: 'background.paper',
        p: { xs: 2.25, md: 3 },
      }}
    >
      <VisitSectionTitle>พิกัดบ้าน</VisitSectionTitle>

      {/* Input */}
      <TextField
        id='visit-map-input'
        fullWidth
        label='ลิงก์ Google Maps หรือพิกัดบ้าน'
        placeholder='เช่น https://maps.google.com/... หรือ 13.756331,100.501762'
        {...mapInputReg}
        onChange={(e) => {
          void mapInputReg.onChange(e);
          clearPreview();
        }}
        onPaste={(e) => {
          const parsedMap = parseMapInput(e.clipboardData.getData('text'));
          if (!parsedMap) return;
          // Wait for the browser to finish inserting the pasted text before replacing it
          setTimeout(() => applyParsedMap(parsedMap), 0);
        }}
        onBlur={(e) => {
          const parsedMap = parseMapInput(e.target.value);
          if (parsedMap) applyParsedMap(parsedMap);
        }}
        slotProps={{
          input: {
            endAdornment: mapInput ? (
              <InputAdornment position='end'>
                <IconButton
                  id='visit-map-input-clear-button'
                  aria-label='ล้างพิกัดบ้าน'
                  size='small'
                  edge='end'
                  onClick={() => {
                    form.setValue('mapInput', '');
                    clearPreview();
                  }}
                >
                  <Close fontSize='small' />
                </IconButton>
              </InputAdornment>
            ) : null,
          },
        }}
      />

      {/* Secondary actions */}
      <Stack direction='row' spacing={0.5} sx={{ mt: 1, mb: 2 }}>
        <Button
          id='visit-map-open-google-button'
          size='small'
          variant='text'
          color='secondary'
          onClick={handleOpenGoogleMaps}
          sx={{ fontSize: '0.72rem', px: 1, minWidth: 0 }}
        >
          เปิด Google Maps
        </Button>
        {mapEmbedUrl ? (
          <Button
            id='visit-map-toggle-preview-button'
            size='small'
            variant='text'
            color='info'
            onClick={() => setIsPreviewOpen((current) => !current)}
            sx={{ fontSize: '0.72rem', px: 1, minWidth: 0 }}
          >
            {isPreviewOpen ? 'ซ่อนแผนที่' : 'ดูแผนที่'}
          </Button>
        ) : null}
      </Stack>

      {mapError ? (
        <Alert severity='warning' id='visit-map-error-alert' sx={{ mb: 2 }}>
          {mapError}
        </Alert>
      ) : null}

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            id='visit-map-place-label'
            fullWidth
            label='ชื่อจุดบ้านหรือชื่อหมุด'
            placeholder='เช่น บ้านน้องต้น ซอย 3'
            {...form.register('mapPlaceLabel')}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            id='visit-map-coordinates'
            fullWidth
            label='พิกัดที่อ่านได้'
            value={mapPreview?.coordinates ?? '-'}
            slotProps={{ input: { readOnly: true } }}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            id='visit-map-landmark'
            fullWidth
            multiline
            minRows={2}
            label='จุดสังเกตใกล้บ้าน'
            placeholder='เช่น เลยร้านชำมาประมาณ 200 เมตร บ้านสีฟ้าหลังมุม'
            {...form.register('mapLandmark')}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            id='visit-map-travel-note'
            fullWidth
            multiline
            minRows={2}
            label='หมายเหตุการเดินทาง'
            placeholder='เช่น รถยนต์เข้าซอยได้ถึงหน้าบ้าน หรือควรนัดผู้ปกครองให้ออกมารับ'
            {...form.register('mapTravelNote')}
          />
        </Grid>
      </Grid>

      {mapEmbedUrl ? (
        <Collapse in={isPreviewOpen} timeout='auto' unmountOnExit>
          <Box
            id='visit-map-preview-wrapper'
            sx={{
              mt: 2.5,
              p: 1,
              borderRadius: 'var(--shape-surface, 8px)',
              bgcolor: 'background.paper',
            }}
          >
            <Box
              id='visit-map-preview-iframe'
              component='iframe'
              title='แผนที่บ้านนักเรียน'
              src={mapEmbedUrl}
              loading='lazy'
              referrerPolicy='no-referrer-when-downgrade'
              sx={{
                width: '100%',
                height: { xs: 260, md: 320 },
                border: 0,
                borderRadius: 'var(--shape-control, 6px)',
                display: 'block',
              }}
            />
          </Box>
        </Collapse>
      ) : null}
    </Box>
  );
};

export default VisitMapFields;
