import Box from '@mui/material/Box';
import { useState, type ReactNode } from 'react';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import type { VisitMapData } from '@/hooks/queries/useVisits';
import { AppTextField } from '@/@core/components/form';
import { OpenInNew } from '@/@core/components/icon/lucide';
import { TYPE_SCALE } from '@/@core/theme/tokens';
import VisitMapFrame from '@/views/apps/visit/list/components/VisitMapFrame';
import VisitSection from '@/views/apps/visit/list/components/VisitSection';
import type { VisitFormValues } from '@/views/apps/visit/list/visit-form';
import { buildGoogleMapsEmbedUrl, buildVisitMapPayload, GOOGLE_MAPS_URL } from '@/views/apps/visit/list/visit-map';

type ParsedMap = NonNullable<ReturnType<typeof buildVisitMapPayload>>;

interface VisitMapFieldsProps {
  children: ReactNode;
  form: UseFormReturn<VisitFormValues>;
  initialMapData: VisitMapData | null;
  mapError: string;
  onMapErrorChange: (message: string) => void;
}

const VisitMapFields = ({ children, form, initialMapData, mapError, onMapErrorChange }: VisitMapFieldsProps) => {
  const [mapPreview, setMapPreview] = useState<VisitMapData | null>(initialMapData);
  const mapInput = useWatch({ control: form.control, name: 'mapInput' });
  const mapInputReg = form.register('mapInput');

  const parseMapInput = (value: string) => {
    const [placeLabel, landmark, travelNote] = form.getValues(['mapPlaceLabel', 'mapLandmark', 'mapTravelNote']);
    return buildVisitMapPayload(value, placeLabel, landmark, travelNote);
  };

  const applyParsedMap = ({ visitMap, mapData }: ParsedMap) => {
    form.setValue('mapInput', visitMap);
    setMapPreview(mapData);
    onMapErrorChange('');
  };

  const clearPreview = () => {
    setMapPreview(null);
    onMapErrorChange('');
  };

  const handleOpenGoogleMaps = () => {
    const targetUrl = mapPreview?.googleMapsUrl || mapInput.trim() || GOOGLE_MAPS_URL;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <Grid container spacing={4}>
      <Grid size={{ xs: 12, sm: 6 }}>{children}</Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <VisitSection
          id='visit-record-map-section'
          title='พิกัดบ้าน'
          action={
            <Button
              id='visit-map-open-google-button'
              size='small'
              startIcon={<OpenInNew />}
              onClick={handleOpenGoogleMaps}
              sx={{ minHeight: { xs: 44, sm: 36 } }}
            >
              เปิด Google Maps
            </Button>
          }
        >
          <Box sx={{ display: { xs: mapPreview ? 'block' : 'none', md: 'block' }, mb: 3 }}>
            <VisitMapFrame
              id='visit-map-preview-iframe'
              embedUrl={buildGoogleMapsEmbedUrl(mapPreview)}
              emptyText='วางลิงก์หรือพิกัดบ้านเพื่อดูแผนที่'
            />
            {mapPreview?.coordinates ? (
              <Typography
                id='visit-map-coordinates'
                sx={{ mt: 2, fontSize: TYPE_SCALE.label.size, color: 'text.secondary' }}
              >
                พิกัด {mapPreview.coordinates}
              </Typography>
            ) : null}
          </Box>
        </VisitSection>
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <AppTextField
          id='visit-map-input'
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
          clearable
          clearLabel='ล้างพิกัดบ้าน'
          onClear={() => {
            form.setValue('mapInput', '');
            clearPreview();
          }}
        />

        {mapError ? (
          <Alert severity='warning' id='visit-map-error-alert'>
            {mapError}
          </Alert>
        ) : null}
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <AppTextField
          id='visit-map-place-label'
          label='ชื่อจุดบ้านหรือชื่อหมุด'
          placeholder='เช่น บ้านน้องต้น ซอย 3'
          {...form.register('mapPlaceLabel')}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <AppTextField
          id='visit-map-landmark'
          multiline
          minRows={2}
          label='จุดสังเกตใกล้บ้าน'
          placeholder='เช่น เลยร้านชำมาประมาณ 200 เมตร บ้านสีฟ้าหลังมุม'
          {...form.register('mapLandmark')}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <AppTextField
          id='visit-map-travel-note'
          multiline
          minRows={2}
          label='หมายเหตุการเดินทาง'
          placeholder='เช่น รถยนต์เข้าซอยได้ถึงหน้าบ้าน หรือควรนัดผู้ปกครองให้ออกมารับ'
          {...form.register('mapTravelNote')}
        />
      </Grid>
    </Grid>
  );
};
export default VisitMapFields;
