import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import type { VisitMapData } from '@/hooks/queries/useVisits';
import VisitInfoRow from '@/views/apps/visit/list/components/VisitInfoRow';
import VisitSectionTitle from '@/views/apps/visit/list/components/VisitSectionTitle';
import { buildGoogleMapsEmbedUrl, getVisitMapUrl } from '@/views/apps/visit/list/visit-map';
import { OpenInNew } from '@/@core/components/icon/lucide';

const VisitDetailMapSection = ({ mapData }: { mapData: VisitMapData }) => {
  const embedUrl = buildGoogleMapsEmbedUrl(mapData);
  const mapUrl = getVisitMapUrl(mapData);

  return (
    <Box
      id='visit-detail-map-section'
      sx={{
        height: '100%',
        p: { xs: 2, sm: 2.5 },
        borderRadius: 'var(--shape-surface, 8px)',
        bgcolor: 'background.paper',
      }}
    >
      <Stack direction='row' sx={{ alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
        <VisitSectionTitle>แผนที่บ้าน</VisitSectionTitle>
        {mapUrl ? (
          <Button
            id='visit-detail-open-map-button'
            component='a'
            href={mapUrl}
            target='_blank'
            rel='noreferrer'
            size='small'
            variant='outlined'
            color='primary'
            endIcon={<OpenInNew sx={{ fontSize: '0.85rem !important' }} />}
            sx={{ flexShrink: 0, ml: 1, height: 30, fontSize: '0.75rem' }}
          >
            เปิด Google Maps
          </Button>
        ) : null}
      </Stack>
      {embedUrl ? (
        <Box
          id='visit-detail-map-embed-wrapper'
          sx={{
            mb: 2,
            borderRadius: 'var(--shape-control, 6px)',
            overflow: 'hidden',
          }}
        >
          <Box
            id='visit-detail-map-iframe'
            component='iframe'
            title='แผนที่บ้านนักเรียน'
            src={embedUrl}
            loading='lazy'
            referrerPolicy='no-referrer-when-downgrade'
            sx={{ width: '100%', height: { xs: 180, sm: 200 }, border: 0, display: 'block' }}
          />
        </Box>
      ) : null}
      {mapData.coordinates ? <VisitInfoRow label='พิกัดบ้าน' value={mapData.coordinates} /> : null}
      {mapData.placeLabel ? <VisitInfoRow label='ชื่อจุดหมุด' value={mapData.placeLabel} /> : null}
      {mapData.landmark ? <VisitInfoRow label='จุดสังเกต' value={mapData.landmark} /> : null}
      {mapData.travelNote ? <VisitInfoRow label='หมายเหตุ' value={mapData.travelNote} /> : null}
    </Box>
  );
};

export default VisitDetailMapSection;
