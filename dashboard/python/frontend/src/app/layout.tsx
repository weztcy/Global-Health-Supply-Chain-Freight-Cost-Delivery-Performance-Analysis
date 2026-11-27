import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Global Health Supply Chain Freight Cost & Delivery Performance Analysis",
  description:
    "Dashboard analitik rantai pasok kesehatan global: efisiensi biaya freight dan ketepatan waktu pengiriman (2006–2015).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className="min-h-screen bg-[#070b14] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
