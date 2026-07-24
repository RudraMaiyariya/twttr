import type { Metadata } from "next";
import "./globals.css";
import SessionWrapper from "@/components/SessionWrapper";
import LeftSidebar from "@/components/LeftSidebar";
import ThemeProvider from "@/components/ThemeProvider";
import { Toaster } from "react-hot-toast";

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
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background">
        <SessionWrapper>
          <ThemeProvider>
            <Toaster 
              position="bottom-center" 
              toastOptions={{
                duration: 4000,
                style: {
                  background: 'var(--card-bg)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-color)',
                }
              }} 
            />
            <div className="flex justify-center w-full max-w-6xl mx-auto px-4 min-h-screen relative">
              <LeftSidebar />
              <main className="flex-1 max-w-[600px] border-l border-r border-border-color">
                {children}
              </main>
            </div>
          </ThemeProvider>
        </SessionWrapper>
      </body>
    </html>
  );
}
