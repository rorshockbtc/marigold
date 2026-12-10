import type { Metadata } from "next";
import { Newsreader, Public_Sans } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { WorkspaceProvider } from "@/lib/workspace/WorkspaceContext";
import { KanbanProvider } from "@/lib/workspace/KanbanContext";
import { PlaybookProvider } from "@/lib/workspace/PlaybookContext";
import { FeedProvider } from "@/lib/workspace/FeedContext";
import { ExportManagerProvider } from "@/hooks/useExportManager";
import AppNavigationWrapper from "@/components/AppNavigationWrapper";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { DuckDBProvider } from "@/lib/data/DuckDBProvider";
import { StateBenchmarkProvider } from "@/lib/data/StateBenchmarkContext";

// Marigold type system: Newsreader (editorial display, optical sizes) + Public Sans
// (the U.S. Web Design System typeface — literally the type of public records).
const newsreader = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
});

const publicSans = Public_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Marigold Insights ❁ | Local-First Public Big Data & Civic Stories",
  description: "Explore millions of rows of public federal data—bridges, housing permits, federal spending, Treasury fiscal reports, hospitals, and local civic files—directly in browser DuckDB-Wasm or offline air-gapped compute.",
  metadataBase: new URL("https://marigoldinsights.org"),
  keywords: ["public data analysis", "local-first analytics", "DuckDB-Wasm", "civic data stories", "county scorecard", "FHWA bridges", "USAspending", "Census building permits", "zero-PII offline compute"],
  openGraph: {
    title: "Marigold Insights ❁ | Local-First Public Big Data & Civic Stories",
    description: "Big public data built for your laptop. Explore 3,200+ U.S. counties, subscribe to recurring federal data watches, or run air-gapped offline audits.",
    url: "https://marigoldinsights.org",
    siteName: "Marigold Insights",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/hero-landscape.png",
        width: 1200,
        height: 630,
        alt: "Marigold Insights - Local-First Public Big Data & Civic Stories",
      }
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Marigold Insights ❁ | Local-First Public Big Data & Civic Stories",
    description: "Big public data built for your laptop. Subscribe to recurring federal data watches, tell verifiable data stories, or analyze private files offline.",
    images: ["/hero-landscape.png"],
  },
};

import MobileWarning from "@/components/MobileWarning";
import LocalDevTools from "@/components/dev/LocalDevTools";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider dynamic publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "pk_test_ZXF1aXBwZWQtZGFzc2llLTkxLmNsZXJrLmFjY291bnRzLmRldiQ"}>
      <html lang="en" suppressHydrationWarning>
        <body suppressHydrationWarning className={`${publicSans.variable} ${newsreader.variable} font-sans antialiased min-h-screen flex flex-col`}>
          <AuthProvider>
            <StateBenchmarkProvider>
              <WorkspaceProvider>
                <KanbanProvider>
                  <PlaybookProvider>
                    <FeedProvider>
                      <DuckDBProvider>
                        <ExportManagerProvider>
                          <AppNavigationWrapper>
                            {children}
                          </AppNavigationWrapper>
                        </ExportManagerProvider>
                      </DuckDBProvider>
                    </FeedProvider>
                  </PlaybookProvider>
                </KanbanProvider>
              </WorkspaceProvider>
            </StateBenchmarkProvider>
          </AuthProvider>
          <MobileWarning />
          <LocalDevTools />
          <Analytics />
          <SpeedInsights />
        </body>
      </html>
    </ClerkProvider>
  );
}
