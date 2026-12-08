import { AnalyticsProvider } from "@/components/analytics-provider";
import { CommandMenuProvider } from "@/components/command-menu/command-menu-provider";
import Navbar from "@/components/navbar";
import { SkyProvider } from "@/components/sky/sky-provider";
import { TabTitleNudge } from "@/components/tab-title-nudge";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SoundProvider } from "@/hooks/use-sound-effects";
import { DATA } from "@/data/resume";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

// Geist (OFL), self-hosted: Next 14's Google font list predates it.
const fontSans = localFont({
  src: "./fonts/Geist-Variable.woff2",
  variable: "--font-sans",
  weight: "100 900",
  display: "swap",
});

const fontMono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  variable: "--font-mono",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(DATA.url),
  title: {
    default: SITE_TITLE,
    template: `%s | ${DATA.name}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: DATA.name,
  authors: [{ name: DATA.name, url: DATA.url }],
  creator: DATA.name,
  keywords: [
    "Sourav Pathak",
    "Software Engineer",
    "Full-stack developer",
    "Next.js developer",
    "React developer",
    "Generative AI",
    "Portfolio",
    "West Bengal",
    "India",
  ],
  alternates: { canonical: "/" },
  // Images come from app/opengraph-image.png and app/twitter-image.png.
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: DATA.name,
    locale: "en_US",
    type: "profile",
    firstName: "Sourav",
    lastName: "Pathak",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f9fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d12" },
  ],
};

/** Tells search engines who this site is about (schema.org Person). */
const PERSON_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: DATA.name,
  url: DATA.url,
  image: new URL(DATA.avatarUrl, DATA.url).toString(),
  jobTitle: "Software Engineer",
  description: SITE_DESCRIPTION,
  address: { "@type": "PostalAddress", addressRegion: "West Bengal", addressCountry: "IN" },
  email: `mailto:${DATA.contact.email}`,
  sameAs: [DATA.contact.social.GitHub.url, DATA.contact.social.LinkedIn.url],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased mx-auto",
          fontSans.variable,
          fontMono.variable
        )}
      >
        <script
          type="application/ld+json"
          // Static data from DATA; "<" is escaped so it can't close the script tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_JSON_LD).replace(/</g, "\\u003c") }}
        />
        <ThemeProvider attribute="class" defaultTheme="light">
          <TooltipProvider delayDuration={0}>
            <SoundProvider>
              <SkyProvider>
                <CommandMenuProvider>
                  {children}
                  <Navbar />
                </CommandMenuProvider>
              </SkyProvider>
              <TabTitleNudge />
              <Analytics />
              <AnalyticsProvider />
            </SoundProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
