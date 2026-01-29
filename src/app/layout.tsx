import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: '吃什麼 - 選擇障礙終結者',
  description: '多人即時轉盤決策應用，讓命運決定今天吃什麼！',
  keywords: ['轉盤', '選擇障礙', '吃什麼', '餐廳', '決策', '多人'],
  authors: [{ name: '吃什麼團隊' }],
  openGraph: {
    title: '吃什麼 - 選擇障礙終結者',
    description: '建立房間、邀請朋友、新增餐廳選項，讓轉盤決定今天吃什麼！',
    type: 'website',
    locale: 'zh_TW',
    siteName: '吃什麼',
  },
  twitter: {
    card: 'summary_large_image',
    title: '吃什麼 - 選擇障礙終結者',
    description: '建立房間、邀請朋友、新增餐廳選項，讓轉盤決定今天吃什麼！',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
