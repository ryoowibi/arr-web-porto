import type React from "react"
import type { Metadata, Viewport } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Yoannes De Deo Haryo Wibisono — Mobile & Backend Developer",
  description:
    "Interactive 3D portfolio of Yoannes De Deo Haryo Wibisono (Dedeo) — Mobile & Backend Developer building native Android (Kotlin & Jetpack Compose), Flutter, Node.js APIs, AI, and Web3 products.",
  icons: { icon: "/profile.png" },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#EFECE5",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=zodiak@2&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@1&f[]=satoshi@1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
