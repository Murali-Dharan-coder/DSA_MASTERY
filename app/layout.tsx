import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";

export const metadata: Metadata = {
  title: "DSA Mastery Hub | Master Java Algorithms",
  description: "Learn Data Structures and Algorithms visually in Java from Zero to Hero.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased font-sans dot-pattern">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange={false}
        >
          <div className="flex min-h-screen relative">
            <Navbar />
            <Sidebar />
            <main className="flex-1 page-container transition-all-smooth">
              {children}
            </main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
