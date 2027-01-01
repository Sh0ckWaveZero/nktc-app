import { alpha } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';

import type { Skin } from '@/@core/layouts/types';
import { hexToRGBA } from '@/@core/utils/hex-to-rgba';

/** Side padding of a menu row. It centers the icon while only the icon rail is visible. */
export const getNavRowPadding = (isRail: boolean, _collapsedNavWidth: number, _navigationBorderWidth: number) => {
  if (!isRail) return { pl: 3, pr: 3 };

  return { pl: 0, pr: 0 };
};

/** พื้นสีหลักแบบจางของรายการที่เปิดอยู่ */
export const getActiveRowColor = (theme: Theme) => alpha(theme.palette.primary.main, 0.14);

export const getGroupToggleColor = (theme: Theme, skin: Skin) =>
  skin === 'semi-dark'
    ? {
        color: `rgba(${theme.palette.customColors.dark}, 0.68) !important`,
        ...theme.applyStyles('dark', {
          color: `rgba(${theme.palette.customColors.light}, 0.68) !important`,
        }),
      }
    : {
        color: `${theme.palette.text.secondary} !important`,
      };

const getSemiDarkGroupColors = (channel: string) => ({
  color: `rgba(${channel}, 0.87)`,
  '&:hover': {
    backgroundColor: `rgba(${channel}, 0.04)`,
  },
  '&.Mui-selected': {
    backgroundColor: `rgba(${channel}, 0.08)`,
    '&:hover': {
      backgroundColor: `rgba(${channel}, 0.12)`,
    },
  },
});

export const getGroupButtonColors = (theme: Theme, skin: Skin) =>
  skin === 'semi-dark'
    ? {
        ...getSemiDarkGroupColors(theme.palette.customColors.dark),
        ...theme.applyStyles('dark', getSemiDarkGroupColors(theme.palette.customColors.light)),
      }
    : {
        '&.Mui-selected': {
          backgroundColor: getActiveRowColor(theme),
          '&:hover': {
            backgroundColor: getActiveRowColor(theme),
          },
        },
      };

export const getSectionTitleColors = (theme: Theme, skin: Skin) => {
  const { customColors, text } = theme.palette;
  const dividerSelector = '& hr';
  const dividerOpacity = 0.3;

  return skin === 'semi-dark'
    ? {
        color: `rgba(${customColors.dark}, 0.68)`,
        [dividerSelector]: { borderColor: `rgba(${customColors.dark}, ${dividerOpacity})` },
        ...theme.applyStyles('dark', {
          color: `rgba(${customColors.light}, 0.68)`,
          [dividerSelector]: { borderColor: `rgba(${customColors.light}, ${dividerOpacity})` },
        }),
      }
    : {
        color: text.secondary,
        [dividerSelector]: { borderColor: `rgba(${customColors.main}, ${dividerOpacity})` },
      };
};

const getFadeOut = (color: string) => ({
  background: `linear-gradient(${color} 5%,${hexToRGBA(color, 0.85)} 30%,${hexToRGBA(color, 0.5)} 65%,${hexToRGBA(
    color,
    0.3,
  )} 75%,transparent)`,
});

/** Fade shown under the menu header once the menu is scrolled. */
export const getScrollShadowStyles = (theme: Theme, skin: Skin) =>
  skin === 'semi-dark'
    ? {
        ...getFadeOut(theme.palette.customColors.darkBg),
        ...theme.applyStyles('dark', getFadeOut(theme.palette.customColors.lightBg)),
      }
    : getFadeOut(theme.palette.customColors.frameBg);
