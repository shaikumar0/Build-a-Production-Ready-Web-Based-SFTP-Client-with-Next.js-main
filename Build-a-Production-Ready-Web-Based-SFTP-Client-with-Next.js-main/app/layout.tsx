import type { Metadata } from "next";
import "./globals.css";
import { ReactQueryProvider } from "./providers";

export const metadata: Metadata = {
  title: "SFTP Web Client",
  description: "Secure browser-based SFTP manager"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-900 text-slate-100">
        <ReactQueryProvider>
          <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-6 gap-4">
            <header className="flex items-center justify-between">
              <h1 className="text-2xl font-semibold tracking-tight">SFTP Manager</h1>
              <span className="text-sm text-slate-400">Secure streaming SFTP UI</span>
            </header>
            {children}
          </div>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
