import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { Suspense } from "react";

import { AuthProvider } from "@/components/AuthProvider";
import { Nav } from "@/components/Nav";
import { Spinner } from "@/components/ui";

import "./globals.css";

const heading = Bricolage_Grotesque({ variable: "--font-heading", subsets: ["latin"] });
const body = Inter({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Midnight Munchies",
  description: "Late-night snacks from the people down your hostel corridor.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable} h-full antialiased`}>
      {/* Browser extensions can add attributes to body before React hydrates. */}
      <body className="flex min-h-full flex-col font-sans" suppressHydrationWarning>
        <AuthProvider>
          {/* Nav and pages read the URL (usePathname/useParams), which Next.js 16 streams in
              behind Suspense so the static shell can be prerendered. */}
          <Suspense fallback={<div className="h-[72px] border-b border-line" />}>
            <Nav />
          </Suspense>
          <main className="page-shell">
            <Suspense fallback={<Spinner />}>{children}</Suspense>
          </main>
          <footer className="site-footer">
            <div><strong>Midnight Munchies</strong><span>Hostel marketplace</span></div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
