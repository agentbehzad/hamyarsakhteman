import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { BRAND } from "@/design/tokens";

const SITE_URL = "https://hamyarsakhteman.ir";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "همیارساختمان | ساختن، با همیار مطمئن",
    template: "%s | همیارساختمان",
  },
  description:
    "همیارساختمان؛ دایرکتوری خدمات ساختمانی و فروش مصالح در تکاب و استان آذربایجان غربی. متخصصان تأییدشده بازسازی، ساخت‌وساز، برق، لوله‌کشی، نما و کاشی را با نظرات واقعی پیدا کنید.",
  keywords: [
    "خدمات ساختمانی تکاب",
    "پیمانکار ساختمان",
    "بازسازی منزل",
    "مصالح ساختمانی",
    "همیارساختمان",
    "متخصص ساختمان آذربایجان غربی",
  ],
  applicationName: "همیارساختمان",
  authors: [{ name: "همیارساختمان" }],
  alternates: { canonical: "/" },
  openGraph: {
    title: "همیارساختمان | ساختن، با همیار مطمئن",
    description:
      "پیدا کردن متخصصان تأییدشده ساختمانی و فروشندگان مصالح در تکاب و شهرهای همجوار؛ با نظرات واقعی و کمیسیون شفاف.",
    url: SITE_URL,
    siteName: "همیارساختمان",
    locale: "fa_IR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "همیارساختمان | ساختن، با همیار مطمئن",
    description:
      "دایرکتوری خدمات ساختمانی و مصالح در تکاب — متخصص تأییدشده پیدا کنید یا ثبت‌نام کنید.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: BRAND.themeColor,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground min-h-screen">
        {/* Phase 4 H3 fix: preloads previously pointed at Vazirmatn-Regular/Bold.woff2,
            which do not exist in the repo (404 on every load). The @font-face in
            globals.css serves the variable font — preload exactly that file. */}
        <link
          rel="preload"
          href="/fonts/Vazirmatn-Variable.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
        {children}
        <Toaster position="top-center" richColors dir="rtl" />
      </body>
    </html>
  );
}
