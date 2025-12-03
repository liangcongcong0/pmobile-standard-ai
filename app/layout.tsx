import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "手机银行智能助手",
  description: "智能助手应用",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
