import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import type { Session } from "next-auth"
import Providers from "@/app/components/Providers"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ModelMatch",
  description: "Find the best AI model for your project",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions) as (Session & {
    user: { role?: string }
  }) | null

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
  <Providers>
    <nav className="border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold text-gray-900 dark:text-white hover:opacity-80">
          ModelMatch
        </Link>
        <div className="flex items-center gap-4">
          {session?.user?.role === "admin" && (
            <Link href="/admin" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">
              Admin Panel
            </Link>
          )}
          {session ? (
            <form action="/api/auth/signout" method="POST" className="inline">
              <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-100 rounded-lg transition-colors">
                Sign out
              </button>
            </form>
          ) : (
            <Link href="/auth/signin" className="px-4 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-100 rounded-lg transition-colors">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </nav>
    {children}
  </Providers>
</body>
    </html>
  );
}
