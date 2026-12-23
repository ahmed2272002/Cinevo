
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import logo from "../../assets/logo.png";
import {
  SiFacebook,
  SiInstagram,
  SiTiktok,
} from "@icons-pack/react-simple-icons";
import { FaLinkedin } from "react-icons/fa";
import { Button } from "../ui/button";
import { GetAccountDetails } from "@/services/auth.services";

interface AccountDetails {
  username: string;
  name: string;
}

const socialLinks = [
  { name: "TikTok", href: "https://www.tiktok.com/@a7mosama?_r=1&_t=ZS-9CGSWQc6LNy", Icon: SiTiktok },
  { name: "Facebook", href: "https://www.facebook.com/share/1BggGLrAuU/", Icon: SiFacebook },
  { name: "Instagram", href: "https://www.instagram.com/a7med_web.dev?utm_source=qr&bqrl=Zmc3MWJpdnBkemFi", Icon: SiInstagram },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/ahmed-osama-182a831ba?utm_source=share_via&utm_content=profile&utm_medium=member_android", Icon: FaLinkedin },
];

const exploreLinks = [
  { name: "Home", href: "/" },
  { name: "Movies", href: "/movies" },
  { name: "TV Shows", href: "/tvShows" },
  { name: "Anime", href: "/anime" },
  { name: "Search", href: "/search" },
];

const accountLinks = [
  { name: "My Account", href: "/account" },
  { name: "My Favorites", href: "/account/favorites" },
  { name: "My Watchlist", href: "/account/watchlist" },
  { name: "Watch History", href: "/account/history" },
  { name: "Settings", href: "/account/settings" },
];

const linkClass =
  "text-white/65 text-sm font-light transition-colors duration-200 hover:text-red-600";

export default function Footer() {
  const [account, setAccount] = useState<AccountDetails | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    let active = true;

    async function refreshAccount() {
      try {
        const response = await GetAccountDetails();
        if (active) {
          setAccount(response.success ? response.data : null);
        }
      } catch (error) {
        console.error("Footer Account Error:", error);
        if (active) setAccount(null);
      } finally {
        if (active) setAuthChecked(true);
      }
    }

    function handleAuthUpdated() {
      void refreshAccount();
    }

    void refreshAccount();
    window.addEventListener("cinevo-auth-updated", handleAuthUpdated);

    return () => {
      active = false;
      window.removeEventListener("cinevo-auth-updated", handleAuthUpdated);
    };
  }, []);

  return (
    <footer className="bg-black py-16 border-t border-white/15">
      <div className="container mx-auto px-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">

          {/* Brand */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-1">
              <Image
                src={logo}
                width={50}
                height={50}
                alt="Cinevo Logo"
              />

              <h2 className="text-white text-4xl">
                <span className="text-red-600">C</span>inevo
              </h2>
            </div>

            <p className="text-white text-[13px] mt-3 font-light">
              Your next favorite story starts here.
            </p>

            <p className="text-white/60 text-xs mt-4 leading-6 font-light max-w-sm">
              Explore movies, discover incredible series, and dive into the
              world of anime. Your cinematic journey starts with Cinevo.
            </p>

            <ul className="flex items-center gap-4 mt-6">
              {socialLinks.map(({ name, href, Icon }) => (
                <li key={name}>
                  <a
                    href={href}
                    aria-label={name}
                    className="p-3 rounded-full bg-white/10 border border-white/10 block text-white hover:bg-red-600 hover:border-red-600 hover:scale-110 hover:shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-all duration-300"
                  >
                    <Icon size={18} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2">
            <h3 className="text-white font-bold text-md">
              EXPLORE
            </h3>

            <ul className="mt-5 space-y-4">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* My Cinevo */}
          <div className="lg:col-span-3">
            <h3 className="text-white font-bold text-md">
              MY CINEVO
            </h3>

            <ul className="mt-5 space-y-4">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Login CTA */}
          <div className="lg:col-span-3">
            {authChecked && (
              <>
                <h3 className="text-white font-bold text-md">
                  {account ? "WELCOME BACK!" : "JOIN THE CINEVO EXPERIENCE"}
                </h3>

                <p className="text-white/60 text-[13px] mt-4 leading-6 font-light">
                  {account
                    ? `Welcome, ${account.name?.trim() || account.username}.`
                    : "Sign in and keep track of everything you love."}
                </p>

                {!account && (
                  <Button
                    asChild
                    className="rounded-md mt-5 w-full bg-red-600 hover:bg-red-700 transition-colors"
                  >
                    <Link href="/login">Get Started</Link>
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="border-t border-white/15 mt-14 pt-7 flex flex-col items-center gap-4 text-center md:flex-row md:justify-between">
          <p className="text-white/50 text-[11px] tracking-wider">
            © 2026 CINEVO. ALL RIGHTS RESERVED.
          </p>

          <p className="text-white/40 text-[11px] leading-5 max-w-lg">
            Created by <a href="https://www.instagram.com/a7med_web.dev?utm_source=qr&bqrl=Zmc3MWJpdnBkemFi" className="text-red-600">@a7med_web.dev</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
