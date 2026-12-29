import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import type { VisitMapData } from '@/hooks/queries/useVisits';
import VisitInfoRow from '@/views/apps/visit/list/components/VisitInfoRow';
import VisitMapFrame from '@/views/apps/visit/list/components/VisitMapFrame';
import VisitDetailEmpty from './VisitDetailEmpty';
import VisitSection from '@/views/apps/visit/list/components/VisitSection';
import { buildGoogleMapsEmbedUrl, getVisitMapUrl } from '@/views/apps/visit/list/visit-map';
import { OpenInNew } from '@/@core/components/icon/lucide';

const VisitDetailMapSection = ({ mapData }: { mapData: VisitMapData | null }) => {
  const mapUrl = mapData ? getVisitMapUrl(mapData) : null;
  const embedUrl = buildGoogleMapsEmbedUrl(mapData);
  const rows = [
    { label: 'ชื่อจุดหมุด', value: mapData?.placeLabel },
    { label: 'จุดสังเกต', value: mapData?.landmark },
    { label: 'การเดินทาง', value: mapData?.travelNote },
    { label: 'พิกัด', value: mapData?.coordinates },
  ].filter(({ value }) => value);

  return (
    <VisitSection
      id='visit-detail-map-section'
      title='แผนที่บ้าน'
      action={
        mapUrl ? (
          <Button
            id='visit-detail-open-map-button'
            component='a'
            href={mapUrl}
            target='_blank'
            rel='noreferrer'
            size='small'
            startIcon={<OpenInNew />}
            sx={{ minHeight: { xs: 44, sm: 36 } }}
          >
            เปิด Google Maps
          </Button>
        ) : undefined
      }
    >
      {embedUrl ? (
        <VisitMapFrame id='visit-detail-map-iframe' embedUrl={embedUrl} emptyText={null} />
      ) : (
        <VisitDetailEmpty kind='map' />
      )}
      {rows.length > 0 ? (
        <Box component='dl' sx={{ m: 0, mt: 2, '& > :first-of-type': { borderTop: 0 } }}>
          {rows.map(({ label, value }) => (
            <VisitInfoRow key={label} label={label} value={value} />
          ))}
        </Box>
      ) : null}
    </VisitSection>
  );
};

export default VisitDetailMapSection;
