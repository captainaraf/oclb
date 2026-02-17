import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "OCLB — Open Curriculum Library of Bangladesh",
  description:
    "A free, open knowledge vault for the NCTB curriculum of Bangladesh. Browse topics, study articles, and practice problems.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+Bengali:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={inter.variable}>
        <Header />
        {children}
        <footer className="site-footer">
          OCLB — Open Curriculum Library of Bangladesh © 2026. Content based on the NCTB curriculum.
        </footer>
      </body>
    </html>
  );
}
