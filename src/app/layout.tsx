import Meta from "@/components/global/Meta"
import { cn } from "@/lib/utils"
import { Inter } from "next/font/google"
import Script from "next/script"

import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <Meta />
      <body className={cn(inter.className, "bg-yellow-50")}>
        {children}
        <Script
          src="https://addtohome.com/s/katefrench.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  )
}
