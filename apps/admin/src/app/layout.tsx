import type { Metadata } from "next";
import "../theme/tokens.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinWiseMY Admin Portal",
  description: "Administrator prototype for FinWiseMY",
};

/** Sets data-theme before the first paint so the portal never flashes the wrong theme. Same key as ThemeToggle. */
const themeScript = `try{var t=localStorage.getItem("finwisemy-admin-theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
