import type React from "react";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/next";
import { AuthWrapper } from "@/components/auth/auth-wrapper";
import { ToastProvider } from "@/components/toast-provider";
import { Suspense } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Loan Management Dashboard",
  description:
    "Professional loan management system with role-based access control",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <Suspense fallback={<div>Loading...</div>}>
          <AuthWrapper requireAuth={true}>{children}</AuthWrapper>
        </Suspense>
        <ToastProvider />
        <Analytics />
      </body>
    </html>
  );
}
