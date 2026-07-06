import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/contact-sales", "/login", "/signup", "/privacy", "/terms", "/status"],
      disallow: ["/dashboard/", "/onboarding/", "/callback/"],
    },
    sitemap: "https://app.edgewrap.pro/sitemap.xml",
  };
}
