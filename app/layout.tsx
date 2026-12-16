import type { Metadata } from "next";
import { Lexend } from "next/font/google";
import "./globals.css";
import { ClientProviders } from "@/lib/client-providers";
import { ServiceWorkerRegistrar } from "@/components/service-worker-registrar";

const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const title = "Moye: Calm Adaptive Learning with Moyin";
const description =
  "Short, gentle lessons that adjust to each child. No timers and no shame. Moyin the honey badger sits beside them the whole way.";

export const metadata: Metadata = {
  // Shared links need a full address. The picture is app/opengraph-image.jpg, made by scripts/moyin-stills.mjs.
  metadataBase: new URL("https://moye-bay.vercel.app"),
  title,
  description,
  openGraph: { title, description, siteName: "Moye", type: "website", locale: "en_GB" },
  twitter: { card: "summary_large_image", title, description },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Moye",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/moyin-192.png",
    apple: "/moyin-192.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${lexend.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[var(--paper)] text-[var(--plum-900)] selection:bg-[var(--plum-100)]">
        <ClientProviders>
          <ServiceWorkerRegistrar />
          {children}
        </ClientProviders>
      </body>
    </html>
  );
}
