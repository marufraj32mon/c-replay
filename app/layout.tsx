import type { Metadata } from "next";
import "./compiled.css";

export const metadata: Metadata = {
  title: "Facebook AI Reply",
  description: "AI-powered Facebook comment reply dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
