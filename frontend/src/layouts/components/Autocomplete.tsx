'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@mui/utils';
import { useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Magnify } from '@/@core/components/icon/lucide';
import VerticalNavItems from '@/navigation/vertical';
import { filterNavigationForAbility } from '@/navigation/vertical/filterNavigation';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import { useStudentsSearch } from '@/hooks/queries/useStudents';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { NavGroup, NavLink, NavSectionTitle, VerticalNavItemsType } from '@/@core/layouts/types';
import type { StudentData } from '@/types/apps/studentTypes';
import SearchResultRow from './autocomplete/SearchResultRow';
import type { MenuSearchItem, SearchResult } from './autocomplete/types';

interface Props {
  hidden: boolean;
}

const SEARCH_DEBOUNCE_MS = 250;
const MIN_STUDENT_QUERY_LENGTH = 2;
const STUDENT_RESULT_LIMIT = 5;
const LISTBOX_ID = 'menu-search-listbox';
const getOptionId = (index: number) => `menu-search-option-${index}`;

// ข้อความบนปุ่ม trigger: มือถือซ่อนแบบ visually hidden (ยังเป็นชื่อ accessible ของปุ่ม) จอ sm ขึ้นไปแสดงปกติ จัดด้วย CSS ล้วนจึงปลอดภัยกับ hydration
const triggerLabelSx = {
  border: 0,
  clip: { xs: 'rect(0 0 0 0)', sm: 'auto' },
  height: { xs: 1, sm: 'auto' },
  margin: { xs: -1, sm: 0 },
  overflow: { xs: 'hidden', sm: 'visible' },
  padding: 0,
  position: { xs: 'absolute', sm: 'static' },
  whiteSpace: { xs: 'nowrap', sm: 'normal' },
  width: { xs: 1, sm: 'auto' },
} as const;

const collectSearchItems = (items: VerticalNavItemsType): MenuSearchItem[] => {
  const results: MenuSearchItem[] = [];
  items.forEach((item: NavLink | NavGroup | NavSectionTitle) => {
    if ('sectionTitle' in item) return;
    if ('children' in item && item.children) {
      results.push(...collectSearchItems(item.children));
      return;
    }
    if ('path' in item && item.path && !item.disabled) {
      results.push({ kind: 'menu', title: item.title, path: item.path, subtitle: item.path });
    }
  });
  return results;
};

const studentFullName = (student: StudentData): string =>
  `${student.user?.account?.title ?? ''}${student.user?.account?.firstName ?? ''} ${student.user?.account?.lastName ?? ''}`.trim();

const AutocompleteComponent = ({ hidden }: Props) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const router = useRouter();
  const ability = useContext(AbilityContext);
  const menuItems = useMemo(
    () => collectSearchItems(filterNavigationForAbility(VerticalNavItems(), ability)),
    [ability],
  );

  // หน่วงการยิง API นักเรียน 250ms และค้นเมื่อพิมพ์ตั้งแต่ 2 ตัวอักษรขึ้นไป
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < MIN_STUDENT_QUERY_LENGTH) {
      setDebouncedQuery('');
      return;
    }
    const timer = setTimeout(() => setDebouncedQuery(trimmed), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const { data: studentRows, isFetching: isFetchingStudents } = useStudentsSearch({ q: debouncedQuery });
  const students = ((studentRows ?? []) as StudentData[]).slice(0, STUDENT_RESULT_LIMIT);

  const results = useMemo<SearchResult[]>(() => {
    // subtitle เป็นปลายทางเสมอ จึงให้ค้นจากชื่อหรือ path
    const normalizedQuery = query.trim().toLocaleLowerCase('th');
    const filteredMenus = normalizedQuery
      ? menuItems.filter((item) => `${item.title} ${item.path}`.toLocaleLowerCase('th').includes(normalizedQuery))
      : menuItems;
    const menuRows: SearchResult[] = filteredMenus;
    // นักเรียนแสดงเฉพาะเมื่อคำค้นผ่านการ debounce และยาวพอ
    const studentItems: SearchResult[] =
      debouncedQuery.length >= MIN_STUDENT_QUERY_LENGTH
        ? students.map((student) => ({
            kind: 'student' as const,
            id: student.id,
            title: studentFullName(student),
            subtitle: student.classroom?.name ?? `/apps/student/view/${student.id}`,
            path: `/apps/student/view/${student.id}`,
          }))
        : [];
    return [...menuRows, ...studentItems];
  }, [menuItems, query, debouncedQuery, students]);

  // พิมพ์หรือเปิดใหม่ให้ active อยู่แถวแรกเสมอ — ต้องไม่ผูกกับจำนวนผลลัพธ์ ไม่งั้นตอนผลนักเรียนมาถึงหลัง debounce แถวที่ไฮไลต์จะกระโดดกลับขึ้นบนระหว่างที่ผู้ใช้กำลังเลื่อน
  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  // ผลลัพธ์อาจสั้นลงกว่าลำดับที่ไฮไลต์อยู่ จึงกันไม่ให้ชี้เกินแถวสุดท้าย
  const lastIndex = Math.max(results.length - 1, 0);
  const highlightedIndex = Math.min(activeIndex, lastIndex);
  const activeOptionId = results.length > 0 ? getOptionId(highlightedIndex) : undefined;

  // แป้นลูกศรเลื่อนแถวที่ไฮไลต์ แต่ลิสต์ไม่เลื่อนตามเอง ต้องเลื่อนให้แถวที่ไฮไลต์อยู่ในจอ
  useEffect(() => {
    if (!activeOptionId) return;
    document.getElementById(activeOptionId)?.scrollIntoView({ block: 'nearest' });
  }, [activeOptionId, results]);

  const closePalette = () => {
    setOpen(false);
    setQuery('');
  };

  const handleSelect = (result: SearchResult | undefined) => {
    if (!result) return;
    closePalette();
    router.push(result.path);
  };

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (Math.min(prev, lastIndex) + 1) % results.length);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (Math.min(prev, lastIndex) - 1 + results.length) % results.length);
      return;
    }
    if (event.key === 'Enter') {
      // Enter ระหว่างพิมพ์ด้วย IME คือการยืนยันคำที่กำลังเลือก ไม่ใช่การเลือกแถว
      if (event.nativeEvent.isComposing) return;
      event.preventDefault();
      handleSelect(results[highlightedIndex]);
    }
  };

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === 'Escape') {
        setOpen(false);
        setQuery('');
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  return (
    <>
      {/* ปุ่มมีข้อความของตัวเองใน DOM ทุกขนาดจอ (มือถือซ่อนด้วย CSS) จึงไม่ใส่ aria-label ไม่งั้นโดน axe label-content-name-mismatch */}
      <Button
        id='menu-search-trigger'
        onClick={() => setOpen(true)}
        startIcon={<Magnify />}
        endIcon={
          // ป้ายลัดเป็นส่วนตกแต่ง ไม่ให้เป็นส่วนหนึ่งของชื่อ accessible ของปุ่ม
          <Typography variant='caption' aria-hidden sx={{ display: { xs: 'none', sm: 'inline' } }}>
            ⌘ K
          </Typography>
        }
        sx={{
          width: { xs: 44, sm: 180 },
          minWidth: { xs: 44, sm: 180 },
          height: { xs: 44, sm: 36 },
          minHeight: { xs: 44, sm: 36 },
          justifyContent: 'flex-start',
          color: 'text.secondary',
          borderRadius: 'var(--shape-control, 6px)',
          px: { xs: 0, sm: 1.5 },
          fontSize: 13,
          '& .MuiButton-startIcon .MuiSvgIcon-root': { fontSize: 18 },
          '& .MuiButton-startIcon': { m: { xs: 0, sm: '0 8px 0 0' } },
          '& .MuiButton-endIcon': { ml: 'auto', '& .MuiTypography-root': { fontSize: 12 } },
        }}
      >
        <Box component='span' sx={triggerLabelSx}>
          ค้นหาเมนู
        </Box>
      </Button>
      <Dialog open={open} onClose={closePalette} fullWidth maxWidth='sm' fullScreen={hidden}>
        {/* MUI ผูก aria-labelledby ของ dialog ให้เสมอ แต่จะไม่มี element ใดถือ id นั้นถ้าไม่มี DialogTitle ชื่อจึงต้องมาจากหัวข้อนี้ */}
        <DialogTitle sx={visuallyHidden}>ค้นหาเมนู</DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          <TextField
            id='menu-search-input'
            autoFocus
            fullWidth
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder='ค้นหาชื่อคนหรือไปยัง…'
            sx={{
              '& .MuiOutlinedInput-notchedOutline': { border: 0 },
              '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { border: 0 },
              '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { border: 0 },
              '& .MuiOutlinedInput-root.Mui-focused': { boxShadow: 'none' },
              '& .MuiInputBase-input': { fontSize: 16 },
            }}
            slotProps={{
              htmlInput: {
                role: 'combobox',
                'aria-expanded': open,
                'aria-controls': results.length > 0 ? LISTBOX_ID : undefined,
                'aria-autocomplete': 'list',
                'aria-activedescendant': activeOptionId,
                'aria-label': 'ค้นหาชื่อคนหรือไปยัง',
              },
              input: {
                // กล่อง input มี padding-left 14px อยู่แล้ว เพิ่มอีก 2px ให้ขอบซ้ายของแว่นขยาย 20px อยู่ที่ 16px จากขอบ dialog ตามต้นแบบ
                startAdornment: (
                  <InputAdornment position='start' sx={{ pl: 0.5 }}>
                    <Magnify sx={{ fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position='end'>
                    <Typography variant='caption' sx={{ fontSize: 12 }}>
                      ESC
                    </Typography>
                  </InputAdornment>
                ),
              },
            }}
          />
          {/* listbox มีเฉพาะ option เป็นลูก สถานะว่างและกำลังโหลดจึงอยู่นอก List */}
          {results.length > 0 ? (
            <List
              id={LISTBOX_ID}
              role='listbox'
              aria-label='ผลการค้นหา'
              sx={{ maxHeight: 420, overflowY: 'auto', py: 1 }}
            >
              {results.map((result, index) => (
                <SearchResultRow
                  key={result.kind === 'menu' ? `menu:${result.path}` : `student:${result.id}`}
                  result={result}
                  active={index === highlightedIndex}
                  optionId={getOptionId(index)}
                  onHover={() => setActiveIndex(index)}
                  onSelect={() => handleSelect(result)}
                />
              ))}
            </List>
          ) : isFetchingStudents ? (
            // นักเรียนยังค้นไม่เสร็จ ต้องไม่บอกว่าไม่พบ
            <Typography role='status' color='text.secondary' sx={{ px: 3, py: 2, textAlign: 'center' }}>
              กำลังค้นหา…
            </Typography>
          ) : (
            <Box sx={{ px: 3, py: 5, textAlign: 'center' }}>
              <Typography color='text.secondary'>ไม่พบเมนูที่ตรงกับ “{query}”</Typography>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AutocompleteComponent;
