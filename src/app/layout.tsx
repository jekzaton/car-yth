import type { Metadata, Viewport } from 'next';
import { Inter, Noto_Sans_Thai, Outfit } from 'next/font/google';
import './globals.css';
import 'flatpickr/dist/flatpickr.css';
import 'react-toastify/dist/ReactToastify.css';

import { ToastContainer } from 'react-toastify';
import { SidebarProvider } from '@/context/SidebarContext';
import { ThemeProvider } from '@/context/ThemeContext';
import CopyrightGuard from '@/components/common/CopyrightGuard';
import { cn } from '@/lib/utils';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

const notoSansThai = Noto_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-thai',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'ระบบจองยานพาหนะ | โรงพยาบาลยางตลาด',
    template: '%s | ระบบจองยานพาหนะ โรงพยาบาลยางตลาด',
  },
  description:
    'ระบบบริหารจัดการการขอใช้ยานพาหนะราชการ และมอบหมายพนักงานขับรถ โรงพยาบาลยางตลาด',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#10b981' },
    { media: '(prefers-color-scheme: dark)', color: '#090d16' },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      suppressHydrationWarning
      className={cn(
        'font-sans antialiased',
        inter.variable,
        outfit.variable,
        notoSansThai.variable,
      )}
    >
      <body
        className={cn(
          outfit.className,
          notoSansThai.className,
          'bg-background text-foreground relative flex min-h-screen flex-col selection:bg-emerald-500/20 selection:text-emerald-900 dark:bg-gray-950 dark:selection:text-emerald-200',
        )}
      >
        <ThemeProvider>
          <SidebarProvider>
            {/* โครงสร้างหลัก: ขยายเต็มพื้นที่และดัน Footer เครดิตไปอยู่ด้านล่างสุดทุกหน้า */}
            <div className="flex min-h-screen flex-1 flex-col">
              <div className="flex-1">{children}</div>
              <CopyrightGuard />
            </div>

            {/* ระบบแจ้งเตือน Toast */}
            <ToastContainer
              position="top-right"
              autoClose={3000}
              hideProgressBar={false}
              newestOnTop
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="colored"
              toastClassName="!rounded-xl !text-xs !font-medium !shadow-lg"
              style={{
                zIndex: 99998,
                top: '20px',
                right: '20px',
              }}
            />
          </SidebarProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
