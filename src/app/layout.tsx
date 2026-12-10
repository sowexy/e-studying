import type { Metadata } from "next";
import "./globals.css";
import { isSupabaseConfigured } from "@/lib/supabase/config";
export const metadata: Metadata = { title:"E-STUDYING | Your AI Study Partner", description:"A personalised AI learning and examination preparation platform." };
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>
    {!isSupabaseConfigured && <div role="status" className="bg-amber-100 px-4 py-2 text-center text-sm font-semibold text-amber-900">Setup needed: accounts and saved data are unavailable until NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.</div>}
    {children}
  </body></html>;
}
