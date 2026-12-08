import type { Metadata, Viewport } from "next";
import { getSiteConfig } from "@/lib/supabase/queries";
import "./globals.css";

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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#F8F5F0] text-[#292626] antialiased">
        {children}
      </body>
    </html>
  );
}
