import type { Metadata } from "next";
import { Geist, Geist_Mono, Roboto, Montserrat } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Navbar from "@/components/common/Navbar";
import { SettingsProvider } from "@/contexts/SettingsContext";
import Footer from "@/components/common/Footer";

const montserratHeading = Montserrat({
  subsets: ["latin"],
  variable: "--font-heading",
});

const roboto = Roboto({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Cinevo",
    template: "Cinevo | %s",
  },
  description: "Explore movies, TV shows, and anime on Cinevo. Discover titles, trailers, and where to watch.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        "font-sans",
        roboto.variable,
        montserratHeading.variable,
      )}
    >
      <body className="min-h-full flex flex-col" cz-shortcut-listen="true">
        <SettingsProvider>
          <Navbar />
          {children}
          <Footer/>
        </SettingsProvider>
      </body>
    </html>
  );
}
