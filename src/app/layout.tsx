import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { ScoutProvider } from "@/context/ScoutContext";
import { AppShell } from "@/components/layout/AppShell";
import { CommandMenu } from "@/components/layout/CommandMenu";
import { ExpertProfilePanel } from "@/components/experts/ExpertProfilePanel";
import { ToastContainer } from "@/components/ui/ToastContainer";

export const metadata: Metadata = {
  title: "Scout AI — Expert Discovery & Research Workspace",
  description:
    "From research questions to the right conversations. AI-assisted expert discovery with transparent evaluation and human-in-the-loop control.",
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('scout-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var isDark = !stored ? true : (stored === 'dark' || (stored === 'system' && prefersDark));
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full">
        <ScoutProvider>
          <AppShell>{children}</AppShell>
          <CommandMenu />
          <ExpertProfilePanel />
          <ToastContainer />
        </ScoutProvider>
      </body>
    </html>
  );
}
