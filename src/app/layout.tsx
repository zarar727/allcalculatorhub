import type { Metadata } from "next";
import "./globals.css";
import GoogleAnalytics from "@/components/GoogleAnalytics";

/**
 * Root layout. The <html lang> is "en" because English is the only
 * launched language; when a second locale is added, this must read
 * the locale from the route (see ARCHITECTURE.md, "Adding a language").
 */
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "AllCalcHub — Free Age, Percentage, BMI & Loan Calculators",
    template: "%s — AllCalcHub",
  },
  description:
    "Free everyday calculators — age, percentage, BMI and loans. No sign-up, no tracking, calculations run in your browser.",
  verification: {
    google: "AixAHH4Xl0-gk_sGRX-W6xJUfcWGrxIwAuDoY0RR8UI",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <GoogleAnalytics />
        {children}
      </body>
    </html>
  );
}
