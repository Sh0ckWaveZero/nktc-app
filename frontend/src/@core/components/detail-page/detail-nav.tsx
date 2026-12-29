'use client';

import { Fragment, useEffect, useRef } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { APP_BAR_HEIGHT } from '@/@core/theme/tokens/layout';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { DESKTOP_TOP_OFFSET } from './constants';
import type { DetailNavProps } from './types';

/** แถบนำทางส่วนของหน้า แนวนอนเลื่อนข้างบนมือถือ และแนวตั้ง sticky ค้างข้างซ้ายบนจอใหญ่ */
const DetailNav = ({ groups, activeId, ariaLabel, id }: DetailNavProps) => {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const isInitialRenderRef = useRef(true);

  // เลื่อนแถวแนวนอนให้ chip ที่ active มองเห็นเต็ม โดยไม่ยุ่งกับ scroll ของหน้า (ข้ามรอบแรกและ happy-dom ที่ไม่มี scrollTo)
  useEffect(() => {
    if (isInitialRenderRef.current) {
      isInitialRenderRef.current = false;
      return;
    }
    const row = rowRef.current;
    if (!row || typeof row.scrollTo !== 'function') {
      return;
    }
    if (row.scrollWidth <= row.clientWidth) {
      return;
    }
    const activeLink = Array.from(row.querySelectorAll<HTMLAnchorElement>('a')).find(
      (link) => link.getAttribute('href') === `#${activeId}`,
    );
    if (!activeLink) {
      return;
    }
    const offsetLeft =
      activeLink.offsetParent === row
        ? activeLink.offsetLeft
        : activeLink.getBoundingClientRect().left - row.getBoundingClientRect().left;
    const maxScrollLeft = row.scrollWidth - row.clientWidth;
    const target = Math.max(0, Math.min(offsetLeft - (row.clientWidth - activeLink.offsetWidth) / 2, maxScrollLeft));
    row.scrollTo({ left: target, behavior: 'smooth' });
  }, [activeId]);

  return (
    <Box
      component='nav'
      aria-label={ariaLabel}
      id={id}
      sx={(theme) => {
        const toolbarMinHeight = theme.mixins.toolbar.minHeight;
        const minHeight = typeof toolbarMinHeight === 'number' ? toolbarMinHeight : APP_BAR_HEIGHT.desktop;
        const desktopTop = `calc(${minHeight}px + ${DESKTOP_TOP_OFFSET}px)`;
        return {
          position: 'sticky',
          top: 0,
          minWidth: 0,
          zIndex: theme.zIndex.appBar - 1,
          bgcolor: 'customColors.tableHeaderBg',
          pt: { xs: `${APP_BAR_HEIGHT.mobile}px`, sm: `${minHeight}px` },
          mx: -0.5,
          [theme.breakpoints.up('lg')]: {
            top: desktopTop,
            pt: 0,
            bgcolor: 'transparent',
            mx: 0,
          },
        };
      }}
    >
      <Box
        ref={rowRef}
        sx={(theme) => ({
          display: 'flex',
          flexDirection: 'row',
          overflowX: 'auto',
          overflowY: 'hidden',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          py: 1,
          px: 0.5,
          gap: 1,
          [theme.breakpoints.up('lg')]: {
            flexDirection: 'column',
            gap: 0.5,
            overflowX: 'visible',
            overflowY: 'visible',
            py: 0,
            px: 0,
          },
        })}
      >
        {groups.map((group, groupIndex) => (
          <Fragment key={group.label ?? groupIndex}>
            {group.label && (
              <Typography
                variant='overline'
                component='p'
                sx={{
                  display: { xs: 'none', lg: 'block' },
                  color: 'text.secondary',
                  px: 2,
                  mt: groupIndex > 0 ? 4 : 0,
                  mb: 1,
                }}
              >
                {group.label}
              </Typography>
            )}
            {group.items.map((item) => {
              const isActive = activeId === item.id;
              return (
                <Box
                  key={item.id}
                  component='a'
                  href={`#${item.id}`}
                  id={id ? `${id}-link-${item.id}` : undefined}
                  aria-current={isActive ? 'true' : undefined}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    columnGap: 1.5,
                    minHeight: { xs: 44, lg: 36 },
                    px: 2,
                    flexShrink: 0,
                    borderRadius: SHAPE_TOKENS.control,
                    border: '1px solid transparent',
                    color: 'text.secondary',
                    whiteSpace: 'nowrap',
                    textDecoration: 'none',
                    fontSize: '0.875rem',
                    fontWeight: isActive ? 600 : 500,
                    '& .MuiSvgIcon-root': { fontSize: 18 },
                    '&:hover': {
                      bgcolor: 'action.hover',
                      color: 'text.primary',
                    },
                    ...(isActive && {
                      bgcolor: 'background.paper',
                      borderColor: 'divider',
                      color: 'text.primary',
                      '& .MuiSvgIcon-root': { color: 'primary.main' },
                    }),
                    '&:focus-visible': {
                      outline: '2px solid',
                      outlineColor: 'primary.main',
                      outlineOffset: 2,
                    },
                  }}
                >
                  {item.icon}
                  {item.label}
                </Box>
              );
            })}
          </Fragment>
        ))}
      </Box>
    </Box>
  );
};

export default DetailNav;
