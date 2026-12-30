import type { Metadata, Viewport } from 'next/types';
import { Kanit } from 'next/font/google';
import localFont from 'next/font/local';

// ** MUI Imports
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';

// ** Config Imports
import themeConfig from '@/configs/themeConfig';

// ** Component Imports
import Providers from './providers';

// ** Global Styles
import '@/styles/globals.css';

// Force dynamic rendering to prevent static generation issues with React Context
export const dynamic = 'force-dynamic';

// ** Google Fonts
const kanit = Kanit({
  subsets: ['latin', 'thai'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-kanit',
});

// ** Fonts bundled with the app
// OpenEkkamai 1.001, SIL OFL 1.1 (licence in ./fonts/OFL.txt) — https://github.com/worachetdee/OpenEkkamai. Regular is its only weight.
const openEkkamai = localFont({
  src: [{ path: './fonts/OpenEkkamai-Regular.woff2', weight: '400', style: 'normal' }],
  display: 'swap',
  variable: '--font-open-ekkamai',
  preload: false,
});

const DEFAULT_APP_URL = 'http://localhost:3000';

const parseAppUrl = (value: string | undefined): URL => {
  try {
    return new URL(value ?? DEFAULT_APP_URL);
  } catch {
    return new URL(DEFAULT_APP_URL);
  }
};

const APP_URL = parseAppUrl(process.env.NEXT_PUBLIC_APP_URL);

export const viewport: Viewport = {
  colorScheme: 'light dark',
};

export const metadata: Metadata = {
  title: {
    template: `%s - ${themeConfig.templateName}`,
    default: `${themeConfig.templateName} - ระบบดูแลช่วยเหลือนักเรียน`,
  },
  description: `${themeConfig.templateName} - ระบบดูแลช่วยเหลือนักเรียน`,
  keywords: [themeConfig.templateName, 'Student Management', 'Education'],
  authors: [{ name: 'Midseelee' }],
  creator: 'Midseelee',
  publisher: themeConfig.templateName,
  icons: {
    icon: [
      { url: '/favicon.ico', type: 'image/x-icon' },
      { url: '/favicon.svg', type: 'image/svg+xml', sizes: 'any' },
    ],
    shortcut: '/favicon.ico',
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: APP_URL,
  openGraph: {
    type: 'website',
    locale: 'th_TH',
    url: APP_URL,
    title: `${themeConfig.templateName} - ระบบดูแลช่วยเหลือนักเรียน`,
    description: `${themeConfig.templateName} - ระบบดูแลช่วยเหลือนักเรียน`,
    siteName: themeConfig.templateName,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${themeConfig.templateName} - ระบบดูแลช่วยเหลือนักเรียน`,
    description: `${themeConfig.templateName} - ระบบดูแลช่วยเหลือนักเรียน`,
  },
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang='th' className={`${kanit.variable} ${openEkkamai.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        {/* ใส่ class ของ color scheme ก่อน paint แรก ไม่ให้หน้ากะพริบเป็นธีมที่ยังไม่มีสี */}
        <InitColorSchemeScript attribute='class' defaultMode={themeConfig.mode} />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
