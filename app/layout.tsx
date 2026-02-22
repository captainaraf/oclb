import type { Metadata } from 'next';
import { Manrope, Noto_Serif_Bengali } from 'next/font/google';
import 'katex/dist/katex.min.css';
import './globals.css';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: 'OCLB | Open Curriculum Library Bangladesh',
  description:
    'Wikipedia-like open learning platform for Bangladesh national curriculum students with community contributions and AI support.',
  icons: {
    icon: '/icon.png',
  },
};

export const dynamic = 'force-dynamic';

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
});

const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ['bengali', 'latin'],
  variable: '--font-noto-serif-bengali',
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${notoSerifBengali.variable}`}>
        <SiteHeader />
        <main className="app-main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
