"use client";

import Script from "next/script";
import type { ReactNode } from "react";

export function LegacyApplication({ path }: { path: string }) {
  return (
    <>
      <link rel="stylesheet" href="/style.css" precedence="default" />
      <main id="main" tabIndex={-1}>
        <div className="container legacy-loading">Loading {path ? path.replaceAll("-", " ") : "page"}…</div>
      </main>
      <Script src="/legacy-loader.js" strategy="afterInteractive" />
    </>
  );
}
