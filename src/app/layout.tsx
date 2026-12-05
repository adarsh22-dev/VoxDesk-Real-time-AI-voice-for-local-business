import type { Metadata } from "next";
import "@/styles/globals.css";
import { Toaster } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "VoxDesk — AI Voice Agents for Local Business",
  description:
    "Deploy AI voice receptionists that answer calls, book appointments, and handle FAQs 24/7. Built for real estate, auto repair, restaurants, clinics, and more.",
};

const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'){document.documentElement.classList.add('dark')}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
