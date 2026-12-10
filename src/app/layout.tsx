import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title:"E-STUDYING | Your AI Study Partner", description:"A personalised AI learning and examination preparation platform." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }