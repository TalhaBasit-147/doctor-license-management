import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Doctor License Management",
  description: "Manage doctor licenses for your medical platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-bold">DL</span>
                </div>
                <span className="text-gray-900 font-semibold text-base">
                  Doctor License Management
                </span>
              </div>
              <span className="text-xs text-gray-400 hidden sm:block">Medical SaaS Platform</span>
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</main>
      </body>
    </html>
  );
}
