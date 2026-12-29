// ** React Imports
import { ReactNode } from 'react';

// ** Types
import { NavLink } from '@/@core/layouts/types';

export type CardMenuProps = {
  title: string;
  subtitle: string;
  icon: ReactNode;
  color?: string;
  navLink: NavLink | undefined;
  badge?: string;
};
