import { useState } from 'react';
import { usePopper } from 'react-popper';

import type { Settings } from '@/@core/context/settingsContext';

const getPopperOptions = (direction: Settings['direction'], hasParent?: boolean): Parameters<typeof usePopper>[2] => {
  const isRtl = direction === 'rtl';
  const groupPlacement = isRtl ? 'bottom-end' : 'bottom-start';
  const subGroupPlacement = isRtl ? 'left-start' : 'right-start';

  return {
    placement: hasParent ? subGroupPlacement : groupPlacement,
    modifiers: [
      {
        name: 'offset',
        enabled: true,
        options: { offset: hasParent ? [-8, 15] : [isRtl ? 22 : -22, 5] },
      },
      {
        name: 'flip',
        enabled: true,
        options: { fallbackPlacements: ['auto-start', 'right'] },
      },
    ],
  };
};

/** Side of a submenu that faces its parent menu. It gets a gap so the two menus do not touch. */
const getParentSide = (placement: string | undefined, direction: Settings['direction']) => {
  if (placement !== 'right-start' && placement !== 'left-start') return undefined;

  return (placement === 'right-start') === (direction === 'ltr') ? 'left' : 'right';
};

interface UseNavGroupMenuOptions {
  pathname: string;
  direction: Settings['direction'];
  hasParent?: boolean;
}

/** Open state and position of the menu of one horizontal group. The menu closes when the page changes. */
export const useNavGroupMenu = ({ pathname, direction, hasParent }: UseNavGroupMenuOptions) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPathname, setMenuPathname] = useState(pathname);
  const [popperElement, setPopperElement] = useState<HTMLElement | null>(null);
  const [referenceElement, setReferenceElement] = useState<HTMLElement | null>(null);

  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setMenuOpen(false);
  }

  const { styles, attributes, update } = usePopper(
    referenceElement,
    popperElement,
    getPopperOptions(direction, hasParent),
  );

  const openMenu = () => {
    setMenuOpen(true);
    update?.();
  };

  const closeMenu = () => setMenuOpen(false);

  const toggleMenu = () => (menuOpen ? closeMenu() : openMenu());

  return {
    menuOpen,
    openMenu,
    closeMenu,
    toggleMenu,
    setReferenceElement,
    setPopperElement,
    popper: { style: styles.popper, attributes: attributes.popper },
    parentSide: getParentSide(attributes.popper?.['data-popper-placement'], direction),
  };
};
