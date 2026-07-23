import type { Metadata } from "next";
import "./globals.css";
import SessionWrapper from "@/components/SessionWrapper";
import LeftSidebar from "@/components/LeftSidebar";

export const metadata: Metadata = {
  title: "twttr",
  description: "A nostalgic Twitter clone",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col bg-background">
        <SessionWrapper>
          <div className="flex justify-center w-full max-w-6xl mx-auto px-4 min-h-screen relative">
            <LeftSidebar />
            <main className="flex-1 max-w-[600px] border-l border-r border-gray-200">
              {children}
            </main>
          </div>
        </SessionWrapper>
      </body>
    </html>
  );
}
