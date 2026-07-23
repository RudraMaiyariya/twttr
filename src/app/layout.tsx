import type { Metadata } from "next";
import "./globals.css";
import SessionWrapper from "@/components/SessionWrapper";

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
          <nav className="bg-twitter-blue shadow-sm border-b border-blue-400">
            <div className="max-w-5xl mx-auto px-4 h-12 flex items-center justify-between">
              <div className="text-white font-bold text-xl tracking-tight">twttr</div>
            </div>
          </nav>
          
          <main className="min-h-screen pt-4 pb-12">
            {children}
          </main>
        </SessionWrapper>
      </body>
    </html>
  );
}
