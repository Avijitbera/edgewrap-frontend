import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Sales",
  description:
    "Get in touch with the EdgeWrap sales team to discuss custom pricing, custom SLAs, and edge scaling solutions.",
  alternates: {
    canonical: "/contact-sales",
  },
  openGraph: {
    title: "Contact Sales | EdgeWrap",
    description: "Get in touch with the EdgeWrap sales team to discuss custom pricing, custom SLAs, and edge scaling solutions.",
    url: "https://app.edgewrap.pro/contact-sales",
  },
  twitter: {
    title: "Contact Sales | EdgeWrap",
    description: "Get in touch with the EdgeWrap sales team to discuss custom pricing, custom SLAs, and edge scaling solutions.",
  },
};

export default function ContactSalesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
