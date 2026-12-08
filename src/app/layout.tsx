import type { Metadata, Viewport } from "next";
import { Caveat, Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { getSiteConfig } from "@/lib/supabase/queries";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  try {
    const config = await getSiteConfig();
    const title = config.general.site_title || "4 Years of Us";
    const description =
      config.general.seo_description || config.general.tagline;
    return {
      title: {
        default: `${title} — ${config.general.partner_one} & ${config.general.partner_two}`,
        template: `%s | ${title}`,
      },
      description,
      openGraph: {
        title: `${title} — ${config.general.partner_one} & ${config.general.partner_two}`,
        description,
        type: "website",
      },
    };
  } catch {
    return {
      title: "4 Years of Us — Braven & Sani",
      description: "Four Years, Countless Memories, One Beautiful Story.",
    };
  }
}

export const viewport: Viewport = {
  themeColor: "#542E36",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${caveat.variable}`}
    >
      <body className="min-h-screen bg-[#F8F5F0] text-[#292626] antialiased">
        {children}
      </body>
    </html>
  );
}
