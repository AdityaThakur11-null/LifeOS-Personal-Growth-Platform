import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import Providers from "@/components/Providers";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/app.css";
import "./styles/landing.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: { default: "LifeOS - Your personal future planner", template: "%s · LifeOS" },
  description: "Connect your goals, skills, roadmap, tasks and projects in one place that tells you what to do next.",
  applicationName: "LifeOS",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#060b16" },
    { media: "(prefers-color-scheme: light)", color: "#f3f6fc" },
  ],
  width: "device-width",
  initialScale: 1,
};

// Runs before first paint so a saved light/system theme never flashes dark.
const themeScript = `try{var t=localStorage.getItem('lifeos:theme')||'dark';if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <div className="atmosphere" aria-hidden="true" />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
