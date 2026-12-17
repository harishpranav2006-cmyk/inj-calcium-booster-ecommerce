import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "INJ Calcium Booster | INJ Exports",
  description: "Explore INJ Calcium Booster, review product information and contact the INJ Exports team.",
  applicationName: "INJ Exports",
  icons: {
    icon: "/images/logo.webp"
  }
};

export const viewport: Viewport = {
  themeColor: "#123B2A",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <SiteHeader />
        <div className="site-content">{children}</div>
        <SiteFooter />
        <dialog id="divisionDialog" className="legacy-dialog" aria-labelledby="divisionDialogTitle">
          <div className="legacy-dialog-head">
            <h2 id="divisionDialogTitle">Business division</h2>
            <button type="button" id="closeDivisionDialog" aria-label="Close division details">×</button>
          </div>
          <div id="divisionDialogBody" />
        </dialog>
        <dialog id="cartPreview" className="legacy-dialog cart-dialog" aria-labelledby="cartPreviewTitle">
          <div className="legacy-dialog-head">
            <h2 id="cartPreviewTitle">Your shopping bag</h2>
            <button type="button" id="closeCartPreview" aria-label="Close cart">×</button>
          </div>
          <div id="cartPreviewBody" />
        </dialog>
        <div id="toast" role="status" aria-live="polite" />
      </body>
    </html>
  );
}
