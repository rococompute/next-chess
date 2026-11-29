import type { ReactNode } from "react";
import "./globals.css";

export const metadata = { title: "Single-player Chess", description: "Play chess against a local computer opponent." };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
