'use client';

import { useMay } from '@/hooks/useMay';
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Slider from '@mui/material/Slider';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { toast } from 'react-toastify';
import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import Icon from '@/@core/components/icon';
import { useSystemSettings, type BrandingBackground, type BrandingSettings } from '@/hooks/queries/useSystemSettings';
import LoginArtwork from '@/views/pages/auth/components/login-artwork';
import BrandingBackgroundGallery from './BrandingBackgroundGallery';
import { BRANDING_PRESETS, isDrawnBackground } from './branding-backgrounds';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const MAX_BACKGROUND_UPLOADS = 8;
const readImage = (file: File): Promise<string> => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.onerror = () => reject(new Error('อ่านไฟล์ไม่สำเร็จ'));
  reader.readAsDataURL(file);
});

const fileToImage = async (event: ChangeEvent<HTMLInputElement>): Promise<string | null> => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return null;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) throw new Error('รองรับไฟล์ PNG, JPEG และ WebP');
  if (file.size > MAX_IMAGE_SIZE) throw new Error('ไฟล์ต้องมีขนาดไม่เกิน 2 MB');
  return readImage(file);
};

const BrandingSettingsPage = () => {
  const mayUpdate = useMay('branding.update');
  const { settings, updateBranding, isUpdatingBranding } = useSystemSettings();
  const [draft, setDraft] = useState<BrandingSettings>(settings.branding);
  const [previewSize, setPreviewSize] = useState<'desktop' | 'mobile'>('desktop');
  const [ready, setReady] = useState(false);
  const logoLightInputRef = useRef<HTMLInputElement>(null);
  const logoDarkInputRef = useRef<HTMLInputElement>(null);
  const backgroundInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(settings.branding);
    setReady(true);
  }, [settings.branding]);

  const selectedBackground = useMemo(
    () => draft.backgrounds.find((background) => background.id === draft.background.id) ?? draft.background,
    [draft.background, draft.backgrounds],
  );

  const updateDraft = (update: Partial<BrandingSettings>) => setDraft((current) => ({ ...current, ...update }));
  const handleLogoUpload = async (event: ChangeEvent<HTMLInputElement>, type: 'logoLight' | 'logoDark') => {
    try {
      const src = await fileToImage(event);
      if (src) updateDraft({ [type]: src });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'อัปโหลดภาพไม่สำเร็จ');
    }
  };
  const handleBackgroundUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    try {
      if (draft.backgrounds.filter((item) => item.type === 'upload').length >= MAX_BACKGROUND_UPLOADS) {
        event.target.value = '';
        throw new Error('อัปโหลดภาพพื้นหลังได้ไม่เกิน 8 ภาพ');
      }
      const name = event.target.files?.[0]?.name ?? 'ภาพที่อัปโหลด';
      const src = await fileToImage(event);
      if (!src) return;
      const background: BrandingBackground = { id: `background-${Date.now()}-${Math.random().toString(36).slice(2)}`, name, type: 'upload', src };
      updateDraft({ backgrounds: [...draft.backgrounds, background], background });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'อัปโหลดภาพไม่สำเร็จ');
    }
  };
  const handlePublish = async () => {
    try {
      await updateBranding(draft);
      toast.success('เผยแพร่ Branding แล้ว');
    } catch (error) {
      const message = typeof error === 'object' && error !== null && 'response' in error
        ? String((error as { response?: { data?: { message?: string } } }).response?.data?.message ?? '')
        : '';
      toast.error(message || 'บันทึก Branding ไม่สำเร็จ กรุณาตรวจสอบสิทธิ์และไฟล์ภาพ');
    }
  };
  const handleReset = () => {
    const defaults: BrandingSettings = {
      logoLight: null, logoDark: null,
      background: BRANDING_PRESETS.find((item) => item.id === 'brand-artwork')!,
      backgrounds: BRANDING_PRESETS,
      opacity: 0.23, position: 'center', fit: 'cover', fontFamily: settings.branding.fontFamily,
    };
    setDraft(defaults);
  };

  const handleSelectBackground = (background: BrandingBackground) => updateDraft({ background });
  const handleDeleteBackground = (background: BrandingBackground) => {
    const backgrounds = draft.backgrounds.filter((item) => item.id !== background.id);
    updateDraft({ backgrounds, background: draft.background.id === background.id ? backgrounds[0] : draft.background });
  };

  if (!ready) return null;

  return (
    <Stack spacing={4} sx={{ '& button': { minHeight: 44 }, '& :focus-visible': { outline: '3px solid var(--mui-palette-primary-main)', outlineOffset: 2 } }}>
      <PageSummaryBar screenReaderTitle='อัตลักษณ์เว็บไซต์' facts={['จัดการอัตลักษณ์และประสบการณ์หน้าเข้าสู่ระบบของวิทยาลัย']} actions={<Stack direction='row' spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}><Button variant='outlined' onClick={handleReset}>คืนค่าเริ่มต้น</Button><Button variant='contained' onClick={handlePublish} disabled={isUpdatingBranding || !mayUpdate} startIcon={<Icon icon='tabler:world-upload' />}>{isUpdatingBranding ? 'กำลังเผยแพร่…' : 'เผยแพร่การเปลี่ยนแปลง'}</Button></Stack>} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', xl: 'minmax(0, 1.1fr) minmax(360px, .9fr)' }, gap: 3, alignItems: 'start' }}>
        <Stack spacing={3}>
          <Card><CardContent component='section' aria-labelledby='branding-logos-heading'>
            <Typography id='branding-logos-heading' variant='h6' component='h2' sx={{ mb: 0.5 }}>โลโก้ระบบ</Typography><Typography color='text.secondary' variant='body2' sx={{ mb: 2 }}>อัปโหลดภาพ PNG, JPEG หรือ WebP ขนาดไม่เกิน 2 MB ระบบจะสร้าง favicon จากโลโก้สำหรับ light theme</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
              {(['logoLight', 'logoDark'] as const).map((key) => <Box key={key} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 'var(--shape-surface, 8px)' }}>
                <Typography variant='subtitle2' component='h3' sx={{ mb: 1 }}>{key === 'logoLight' ? 'โลโก้สำหรับพื้นสว่าง' : 'โลโก้สำหรับพื้นมืด'}</Typography>
                <Box sx={{ height: 96, display: 'grid', placeItems: 'center', bgcolor: key === 'logoDark' ? 'grey.900' : 'background.default', color: key === 'logoDark' ? 'common.white' : 'text.primary', borderRadius: 'var(--shape-control, 6px)', mb: 1.5 }}>
                  {draft[key] ? <Box component='img' src={draft[key] ?? ''} alt={`ตัวอย่างโลโก้สำหรับพื้น${key === 'logoDark' ? 'มืด' : 'สว่าง'}`} sx={{ width: 76, height: 76, objectFit: 'contain' }} /> : <Typography variant='caption' sx={{ color: 'inherit', fontWeight: FONT_WEIGHTS.semibold }}>ใช้สัญลักษณ์ N เริ่มต้น</Typography>}
                </Box>
                <Button size='small' variant='outlined' fullWidth onClick={() => (key === 'logoLight' ? logoLightInputRef.current : logoDarkInputRef.current)?.click()}>เลือกไฟล์โลโก้สำหรับพื้น{key === 'logoDark' ? 'มืด' : 'สว่าง'}<input ref={key === 'logoLight' ? logoLightInputRef : logoDarkInputRef} hidden aria-hidden='true' tabIndex={-1} type='file' accept='image/png,image/jpeg,image/webp' onChange={(event) => void handleLogoUpload(event, key)} /></Button>
                {draft[key] && <Button size='small' color='inherit' onClick={() => updateDraft({ [key]: null })}>ลบโลโก้</Button>}
              </Box>)}
            </Box>
          </CardContent></Card>

          <Card><CardContent component='section' aria-labelledby='branding-background-heading'>
            <Stack direction='row' sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 0.5 }}><Typography id='branding-background-heading' variant='h6' component='h2'>พื้นหลังหน้าเข้าสู่ระบบ</Typography><Button variant='outlined' size='small' disabled={draft.backgrounds.filter((item) => item.type === 'upload').length >= MAX_BACKGROUND_UPLOADS} startIcon={<Icon icon='tabler:upload' />} onClick={() => backgroundInputRef.current?.click()}>เพิ่มภาพพื้นหลัง<input ref={backgroundInputRef} hidden aria-hidden='true' tabIndex={-1} type='file' accept='image/png,image/jpeg,image/webp' onChange={(event) => void handleBackgroundUpload(event)} /></Button></Stack>
            <Typography color='text.secondary' variant='body2' sx={{ mb: 2 }}>ภาพที่อัปโหลด {draft.backgrounds.filter((item) => item.type === 'upload').length}/{MAX_BACKGROUND_UPLOADS}</Typography>
            <BrandingBackgroundGallery settings={draft} backgrounds={draft.backgrounds} selectedId={draft.background.id} onSelect={handleSelectBackground} onDelete={handleDeleteBackground} />
            <Typography role='status' aria-live='polite' variant='caption' sx={{ display: 'block', mt: 1 }}>เลือกอยู่: {selectedBackground.name}</Typography>
            <Stack spacing={2} sx={{ mt: 3 }}>
              <Box><Typography id='branding-opacity-label' variant='body2'>ความเข้มภาพพื้นหลัง {Math.round(draft.opacity * 100)}%</Typography><Slider value={draft.opacity} min={0} max={0.6} step={0.01} onChange={(_, value) => updateDraft({ opacity: value as number })} aria-labelledby='branding-opacity-label' getAriaValueText={(value) => `${Math.round((value / 0.6) * 60)} เปอร์เซ็นต์`} /></Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
                <FormControl size='small' disabled={isDrawnBackground(selectedBackground)}><InputLabel id='branding-position-label'>ตำแหน่ง</InputLabel><Select labelId='branding-position-label' label='ตำแหน่ง' value={draft.position} onChange={(event) => updateDraft({ position: event.target.value as BrandingSettings['position'] })}><MenuItem value='center'>กึ่งกลาง</MenuItem><MenuItem value='top'>ด้านบน</MenuItem><MenuItem value='bottom'>ด้านล่าง</MenuItem><MenuItem value='left'>ด้านซ้าย</MenuItem><MenuItem value='right'>ด้านขวา</MenuItem></Select></FormControl>
                <FormControl size='small' disabled={isDrawnBackground(selectedBackground)}><InputLabel id='branding-fit-label'>การจัดวาง</InputLabel><Select labelId='branding-fit-label' label='การจัดวาง' value={draft.fit} onChange={(event) => updateDraft({ fit: event.target.value as BrandingSettings['fit'] })}><MenuItem value='cover'>เต็มพื้นที่</MenuItem><MenuItem value='contain'>แสดงภาพครบ</MenuItem><MenuItem value='auto'>ขนาดจริง</MenuItem></Select></FormControl>
              </Box>
              {isDrawnBackground(selectedBackground) && <Typography variant='caption' color='text.secondary'>ตำแหน่งและการจัดวางใช้กับพื้นหลังที่เป็นไฟล์ภาพเท่านั้น</Typography>}
            </Stack>
          </CardContent></Card>

        </Stack>

        <Card sx={{ position: { xl: 'sticky' }, top: 88 }}><CardContent>
          <Stack direction='row' sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2 }}><Box><Typography id='branding-preview-heading' variant='h6' component='h2'>ตัวอย่างก่อนเผยแพร่</Typography><Typography variant='body2' color='text.secondary'>แสดงค่าที่กำลังแก้ไข</Typography></Box><Tabs value={previewSize} onChange={(_, value) => setPreviewSize(value)} aria-label='ขนาดตัวอย่าง' variant='scrollable' scrollButtons='auto'><Tab id='branding-preview-desktop-tab' aria-controls='branding-preview-panel' value='desktop' label='Desktop' /><Tab id='branding-preview-mobile-tab' aria-controls='branding-preview-panel' value='mobile' label='Mobile' /></Tabs></Stack>
          <Box id='branding-preview-panel' role='tabpanel' aria-labelledby={previewSize === 'desktop' ? 'branding-preview-desktop-tab' : 'branding-preview-mobile-tab'} tabIndex={0} sx={{ mx: 'auto', width: previewSize === 'mobile' ? 300 : '100%', maxWidth: '100%', aspectRatio: previewSize === 'mobile' ? '9 / 16' : '16 / 10', borderRadius: 'var(--shape-surface, 8px)', border: '1px solid', borderColor: 'divider', overflow: 'hidden', position: 'relative', bgcolor: 'background.default', transition: 'width .2s' }}>
            <LoginArtwork preview settings={draft} />
            <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', p: 2 }}><Box sx={{ width: '76%', maxWidth: 340, px: 3, py: 3, borderRadius: 'var(--shape-surface, 8px)', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', boxShadow: 'none', textAlign: 'center' }}>
              {draft.logoLight ? <Box component='img' src={draft.logoLight} alt='ตัวอย่างโลโก้' sx={{ width: 58, height: 58, objectFit: 'contain', mb: 1 }} /> : <Typography sx={{ fontSize: 40, fontWeight: FONT_WEIGHTS.bold, lineHeight: 1, color: 'primary.main', mb: 1 }}>N</Typography>}
              <Typography sx={{ fontWeight: FONT_WEIGHTS.semibold, color: 'text.primary' }}>ยินดีต้อนรับ</Typography><Typography variant='caption' sx={{ color: 'text.secondary' }}>ระบบดูแลช่วยเหลือนักเรียน</Typography>
              <Box sx={{ mt: 2, height: 30, borderRadius: 'var(--shape-control, 6px)', bgcolor: 'action.hover' }} /><Box sx={{ mt: 1, height: 30, borderRadius: 'var(--shape-control, 6px)', bgcolor: 'action.hover' }} /><Box sx={{ mt: 1.5, height: 32, borderRadius: 'var(--shape-control, 6px)', bgcolor: 'primary.main' }} />
            </Box></Box>
          </Box>
          <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 1.5 }}>ภาพที่เลือก: {selectedBackground.name}</Typography>
        </CardContent></Card>
      </Box>
    </Stack>
  );
};

export default BrandingSettingsPage;
