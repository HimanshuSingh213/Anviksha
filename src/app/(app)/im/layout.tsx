import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Internal Marks",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function IMLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
