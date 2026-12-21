import { PublicOnly } from "@/features/admin/Navigation";
import { OfflineSupport } from "@/features/events/Offline";
import type { Metadata } from "next";
import { Eczar, Inter, Mukta } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getUser } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { fetchRows } from "@/lib/data";
import { site } from "@/config/site";
import { siteUrl } from "@/lib/utils";

const eczar = Eczar({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-eczar", display: "swap" });
const mukta = Mukta({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-mukta", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${site.name} ${site.chapter}`, template: `%s | ${site.name} ${site.chapter}` },
  description: site.description,
  openGraph: { title: `${site.name} ${site.chapter}`, description: site.description, type: "website", siteName: `${site.name} ${site.chapter}` },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = isSupabaseConfigured() ? await getUser() : null;
  const { rows } = await fetchRows<{ key: string; value: string }>("site_settings", { select: "key,value" });
  const settings = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return (
    <html lang="en" className={`${eczar.variable} ${mukta.variable} ${inter.variable}`}>
      <body>
        <OfflineSupport userId={user?.id} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
        <PublicOnly><Navbar signedIn={Boolean(user)} /></PublicOnly>
        <main id="main">{children}</main>
        <PublicOnly><Footer settings={settings} /></PublicOnly>
      </body>
    </html>
  );
}
