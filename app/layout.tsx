import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import { TooltipProvider } from "@/components/ui/tooltip";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://app.edgewrap.pro"),
  title: {
    default: "EdgeWrap — Edge API Platform",
    template: "%s | EdgeWrap",
  },
  description:
    "Protect, cache, and accelerate your APIs at the edge with EdgeWrap.",
  keywords: [
    "api caching",
    "edge api gateway",
    "waf for apis",
    "api rate limiting edge",
    "edge api platform",
    "ddos mitigation for apis",
    "edge database caching",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/logo.png", type: "image/png" },
    ],
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "EdgeWrap — Edge API Platform",
    description:
      "Protect, cache, and accelerate your APIs at the edge with EdgeWrap.",
    url: "https://app.edgewrap.pro",
    siteName: "EdgeWrap",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "EdgeWrap Logo",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "EdgeWrap — Edge API Platform",
    description:
      "Protect, cache, and accelerate your APIs at the edge with EdgeWrap.",
    images: ["/logo.png"],
  },
  verification: {
    google: "google-site-verification-token",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col has-[aside]:h-screen has-[aside]:overflow-hidden">
        <ThemeProvider>
          <QueryProvider>
            <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
          </QueryProvider>
        </ThemeProvider>
        {/* JSON-LD Structured Data for SEO / GEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "https://app.edgewrap.pro/#organization",
                  "name": "EdgeWrap",
                  "url": "https://app.edgewrap.pro",
                  "logo": {
                    "@type": "ImageObject",
                    "@id": "https://app.edgewrap.pro/#logo",
                    "url": "https://app.edgewrap.pro/logo.png",
                    "caption": "EdgeWrap Logo"
                  },
                  "image": {
                    "@id": "https://app.edgewrap.pro/#logo"
                  },
                  "description": "Protect, cache, and accelerate your APIs at the edge with EdgeWrap."
                },
                {
                  "@type": "WebSite",
                  "@id": "https://app.edgewrap.pro/#website",
                  "url": "https://app.edgewrap.pro",
                  "name": "EdgeWrap",
                  "publisher": {
                    "@id": "https://app.edgewrap.pro/#organization"
                  }
                },
                {
                  "@type": "SoftwareApplication",
                  "@id": "https://app.edgewrap.pro/#software",
                  "name": "EdgeWrap",
                  "url": "https://app.edgewrap.pro",
                  "publisher": {
                    "@id": "https://app.edgewrap.pro/#organization"
                  },
                  "operatingSystem": "All",
                  "applicationCategory": "DeveloperApplication",
                  "description": "Protect, cache, and accelerate your APIs at the edge with EdgeWrap.",
                  "offers": {
                    "@type": "Offer",
                    "price": "0",
                    "priceCurrency": "USD"
                  }
                },
                {
                  "@type": "FAQPage",
                  "@id": "https://app.edgewrap.pro/#faq",
                  "mainEntity": [
                    {
                      "@type": "Question",
                      "name": "What is EdgeWrap?",
                      "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "EdgeWrap is an edge API protection, caching, and acceleration platform that sits in front of your origin servers to handle DDoS mitigation, bot filtering, web application firewall (WAF) rules, and intelligent caching in milliseconds."
                      }
                    },
                    {
                      "@type": "Question",
                      "name": "How does EdgeWrap intelligent caching work?",
                      "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "EdgeWrap caches your API responses directly on a global edge network using Cloudflare Workers and global KV stores. This allows cached endpoints to respond in milliseconds and completely bypasses your origin server, saving database reads and compute costs."
                      }
                    },
                    {
                      "@type": "Question",
                      "name": "Does EdgeWrap support security rules?",
                      "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Yes, EdgeWrap features real-time DDoS protection, bot filtering, IP reputation checks, and custom Web Application Firewall (WAF) rules executed directly at the edge before requests reach your servers."
                      }
                    },
                    {
                      "@type": "Question",
                      "name": "Is there a free tier for EdgeWrap?",
                      "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Yes, EdgeWrap offers a free Starter tier that provides essential protection, caching, and basic analytics to help developers accelerate their API workloads."
                      }
                    }
                  ]
                }
              ]
            })
          }}
        />
      </body>
    </html>
  );
}
