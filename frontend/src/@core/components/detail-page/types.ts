import type { ReactNode } from 'react';

import type { ThemeColor } from '@/@core/layouts/types';

export interface DetailNavItem {
  id: string;
  label: string;
  icon: ReactNode;
}

export interface DetailNavGroup {
  label?: string;
  items: DetailNavItem[];
}

export interface DetailField {
  label: string;
  value: ReactNode;
  fullWidth?: boolean;
}

export interface DetailNavProps {
  groups: DetailNavGroup[];
  activeId?: string;
  ariaLabel: string;
  id?: string;
}

export interface DetailSectionProps {
  id: string;
  icon: ReactNode;
  color?: ThemeColor;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}

export interface DetailFieldsProps {
  items: DetailField[];
}

export interface DetailLayoutProps {
  id?: string;
  ariaLabel: string;
  groups: DetailNavGroup[];
  children?: ReactNode;
}
