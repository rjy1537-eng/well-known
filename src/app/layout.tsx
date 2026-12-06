import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "@/style/style.scss";
import "./globals.css";

import { AlertDialog } from "@/components/common/alert-dialog";
import { AuthWatcher } from "@/components/layout/auth-watcher";
import { Footer } from "@/components/layout/footer";
import { Gnb } from "@/components/layout/gnb";
import { QueryProvider } from "@/lib/query-provider";

// 런타임 env 와 세션 쿠키를 매 요청 반영한다.
export const dynamic = "force-dynamic";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "KSPIA 검사",
  description: "바른인성교육원 KSPIA 인성·지능·적성 검사",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <QueryProvider>
          <Gnb />
          <div className="flex flex-1 flex-col">{children}</div>
          <Footer />
          <AlertDialog />
          <AuthWatcher />
        </QueryProvider>
      </body>
    </html>
  );
}
