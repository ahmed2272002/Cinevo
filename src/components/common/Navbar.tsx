"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Search,
  UserRound,
  LogOut,
  CircleUserRound,
  LoaderCircle,
} from "lucide-react";

import { useSettings } from "@/contexts/SettingsContext";

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from "../ui/dropdown-menu";

import { GetAccountDetails, Logout } from "@/services/auth.services";

interface AccountDetails {
  id: number;
  username: string;
  name: string;
}

export default function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const { settings, isSettingsLoaded } = useSettings();

  useEffect(() => {
    if (!isSettingsLoaded) return;

    if (!settings.movies && path.startsWith("/movies")) {
      router.replace("/");
      return;
    }

    if (!settings.tvShows && path.startsWith("/tvShow")) {
      router.replace("/");
      return;
    }

    if (!settings.anime && path.startsWith("/anime")) {
      router.replace("/");
      return;
    }

    if (path !== "/") return;

    const landingPages: Record<string, string> = {
      home: "/",
      movies: settings.movies ? "/movies" : "/",
      tv: settings.tvShows ? "/tvShow" : "/",
      anime: settings.anime ? "/anime" : "/",
    };

    const target = landingPages[settings.landingPage] || "/";

    if (target !== "/") {
      router.replace(target);
    }
  }, [settings.landingPage, settings.movies, settings.tvShows, settings.anime, isSettingsLoaded, path, router]);

  const [scrolled, setScrolled] = useState(false);
  const [account, setAccount] = useState<AccountDetails | null>(null);
  const [accountLoading, setAccountLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // Get logged-in user
  useEffect(() => {
    let active = true;

    async function getUser() {
      try {
        const response = await GetAccountDetails();

        if (active && response.success && response.data) {
          setAccount(response.data as AccountDetails);
        }
      } catch (error) {
        console.error("Get User Error:", error);
      } finally {
        if (active) {
          setAccountLoading(false);
        }
      }
    }

    getUser();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function updateAuthState() {
      setAccount(null);
      setAccountLoading(false);
    }

    window.addEventListener("cinevo-auth-updated", updateAuthState);

    return () => {
      window.removeEventListener("cinevo-auth-updated", updateAuthState);
    };
  }, []);

  // Navbar scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Logout
  async function handleLogout() {
    if (logoutLoading) return;

    try {
      setLogoutLoading(true);

      const result = await Logout();

      if (!result.success) {
        window.alert(result.message || "Unable to log out. Please try again.");
        return;
      }

      setAccount(null);
      window.dispatchEvent(new Event("cinevo-auth-updated"));

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout Error:", error);
    } finally {
      setLogoutLoading(false);
    }
  }

  // User Menu
  function renderUserMenu() {
    // Loading State
    if (accountLoading) {
      return (
        <Button
          variant="ghost"
          size="icon"
          disabled
          className="rounded-full text-white hover:bg-transparent"
          aria-label="Loading account"
        >
          <LoaderCircle size={23} className="animate-spin" />
        </Button>
      );
    }

    // Guest State
    if (!account) {
      return (
        <Link href="/login">
          <Button className="font-bold rounded-md">Login</Button>
        </Link>
      );
    }

    // Logged In State
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full text-white hover:bg-white/10 hover:text-red-500"
            aria-label="User menu"
          >
            <UserRound size={23} />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          side="bottom"
          sideOffset={10}
          className="z-[100] w-60 max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl border border-white/10 bg-[#171717] p-2 text-white shadow-2xl"
        >
          <DropdownMenuLabel className="px-3 py-3 font-normal">
            <p className="text-sm font-semibold text-white">
              {account.username}
            </p>

            <p className="mt-1 text-xs text-gray-400">TMDB Account</p>
          </DropdownMenuLabel>

          <DropdownMenuSeparator className="bg-white/10" />

          <DropdownMenuItem
            asChild
            className="my-1 cursor-pointer rounded-lg px-3 py-2.5 text-sm focus:bg-white/10 focus:text-white"
          >
            <Link href="/account" className="flex items-center gap-3">
              <CircleUserRound size={18} className="text-gray-400" />
              My Account
            </Link>
          </DropdownMenuItem>

          <DropdownMenuSeparator className="bg-white/10" />

          <DropdownMenuItem
            onSelect={handleLogout}
            disabled={logoutLoading}
            className="my-1 cursor-pointer rounded-lg px-3 py-2.5 text-sm text-red-500 focus:bg-red-500/10 focus:text-red-500"
          >
            {logoutLoading ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <LogOut size={18} />
            )}

            {logoutLoading ? "Logging out..." : "Logout"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-black shadow-lg" : "bg-transparent"
      }`}
    >
      <nav>
        <div className="container mx-auto py-3 sm:py-5">
          <div className="body flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="shrink-0">
              <h1 className="text-3xl text-white sm:text-4xl">
                <span className="text-red-600">C</span>inevo
              </h1>
            </Link>

            {/* Desktop Navigation */}
            <ul className="hidden items-center gap-3 lg:flex">
              <li>
                <Link
                  href="/"
                  className={
                    path === "/" ? "active text-white pb-1" : "text-white pb-1"
                  }
                >
                  Home
                </Link>
              </li>

              {settings.movies && (
                <li>
                  <Link
                    href="/movies"
                    className={
                      path.startsWith("/movies")
                        ? "active text-white pb-1"
                        : "text-white pb-1"
                    }
                  >
                    Movies
                  </Link>
                </li>
              )}

              {settings.tvShows && (
                <li>
                  <Link
                    href="/tvShow"
                    className={
                      path.startsWith("/tvShow")
                        ? "active text-white pb-1"
                        : "text-white pb-1"
                    }
                  >
                    Tv Shows
                  </Link>
                </li>
              )}

              {settings.anime && (
                <li>
                  <Link
                    href="/anime"
                    className={
                      path.startsWith("/anime")
                        ? "active text-white pb-1"
                        : "text-white pb-1"
                    }
                  >
                    Anime
                  </Link>
                </li>
              )}
            </ul>

            {/* Desktop Actions */}
            <div className="hidden gap-8 items-center lg:flex">
              <Link
                href="/search"
                aria-label="Search"
                aria-current={path === "/search" ? "page" : undefined}
              >
                <Search
                  size={20}
                  className={path === "/search" ? "text-red-500" : "text-white"}
                />
              </Link>

              {renderUserMenu()}
            </div>

            {/* Mobile Actions */}
            <div className="flex items-center gap-2 sm:gap-3 lg:hidden">
              <Link
                href="/search"
                aria-label="Search"
                aria-current={path === "/search" ? "page" : undefined}
              >
                <Search
                  size={20}
                  className={path === "/search" ? "text-red-500" : "text-white"}
                />
              </Link>

              {renderUserMenu()}

              <Sheet>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/10 hover:text-white"
                    aria-label="Open navigation menu"
                  >
                    <Menu size={28} />
                  </Button>
                </SheetTrigger>

                <SheetContent
                  side="right"
                  className="border-none bg-black p-6 text-white"
                >
                  <SheetHeader className="p-0 pb-6">
                    <SheetTitle className="sr-only">Navigation menu</SheetTitle>
                  </SheetHeader>

                  <ul className="flex flex-col gap-5">
                    <li>
                      <SheetClose asChild>
                        <Link href="/">Home</Link>
                      </SheetClose>
                    </li>

                    {settings.movies && (
                      <li>
                        <SheetClose asChild>
                          <Link href="/movies">Movies</Link>
                        </SheetClose>
                      </li>
                    )}

                    {settings.tvShows && (
                      <li>
                        <SheetClose asChild>
                          <Link href="/tvShow">Tv Shows</Link>
                        </SheetClose>
                      </li>
                    )}

                    {settings.anime && (
                      <li>
                        <SheetClose asChild>
                          <Link href="/anime">Anime</Link>
                        </SheetClose>
                      </li>
                    )}
                  </ul>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
