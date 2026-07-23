import type { Metadata } from "next";
import "./globals.css";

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
        <div className="w-full bg-zinc-900 border-b border-black shadow-sm h-[40px] flex items-center fixed top-0 z-50">
          <div className="container mx-auto px-4 max-w-5xl flex items-center">
            <span className="text-gray-300 font-bold text-sm tracking-wide mr-6">Home</span>
            <span className="text-gray-500 text-sm tracking-wide mr-6 hover:text-gray-300 cursor-pointer">Profile</span>
            <span className="text-gray-500 text-sm tracking-wide mr-6 hover:text-gray-300 cursor-pointer">Messages</span>
            <span className="text-gray-500 text-sm tracking-wide hover:text-gray-300 cursor-pointer">Who To Follow</span>
          </div>
        </div>
        <main className="flex-1 mt-[55px] container mx-auto px-4 max-w-5xl">
          {children}
        </main>
      </body>
    </html>
  );
}
