// ** Icon imports
import { HorizontalNavItemsType } from '@/@core/layouts/types';
import { HomeOutline, EmailOutline, ShieldOutline } from '@/@core/components/icon/lucide';

const navigation = (): HorizontalNavItemsType => [
  {
    title: 'หน้าหลัก',
    icon: HomeOutline,
    path: '/home',
  },
  {
    title: 'Second Page',
    icon: EmailOutline,
    path: '/second-page',
  },
  {
    title: 'Access Control',
    icon: ShieldOutline,
    path: '/acl',
    action: 'read',
    subject: 'acl-page',
  },
];

export default navigation;
