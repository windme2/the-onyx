import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Instrument_Sans } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { restaurant } from "@/lib/data";
import "./globals.css";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const metadataBase = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:3000"),
);
const defaultTitle = `${restaurant.name} | Rooftop dining across ${restaurant.floors}, Bangkok`;
const description =
  `Sunset dinner buffet, an eight-course tasting menu and a rooftop bar across ${restaurant.floors} overlooking the Chao Phraya. See live table times and book in under a minute.`;
const shareImage = { url: new URL("/opengraph-image", metadataBase), alt: defaultTitle };

export const metadata: Metadata = {
  metadataBase,
  title: {
    default: defaultTitle,
    template: `${restaurant.name} | %s`,
  },
  description,
  applicationName: restaurant.name,
  openGraph: {
    type: "website",
    siteName: restaurant.name,
    title: defaultTitle,
    description,
    locale: "en_GB",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description,
    images: [shareImage],
  },
};

export const viewport: Viewport = {
  themeColor: "#0e1320",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bodoni.variable} ${instrument.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-champagne focus:px-4 focus:py-2 focus:text-night"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
