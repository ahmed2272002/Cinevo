"use client";

import { Button } from "@/components/ui/button";
import {
  Clock,
  Heart,
  LogOut,
  LoaderCircle,
  Settings,
  TableProperties,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { GetAccountDetails, Logout } from "@/services/auth.services";

const accountLinks = [
  { title: "My Account", href: "/account", icon: User },
  { title: "Favorites", href: "/account/favorites", icon: Heart },
  { title: "WatchList", href: "/account/watchlist", icon: TableProperties },
  { title: "History", href: "/account/history", icon: Clock },
  { title: "Settings", href: "/account/settings", icon: Settings },
];

export default function AccountLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkAuthentication() {
      try {
        const response = await GetAccountDetails();
        if (active) {
          if (response.success) {
            setAuthenticated(true);
          } else {
            router.replace("/");
          }
        }
      } catch (error) {
        console.error("Account Authentication Error:", error);
        if (active) router.replace("/");
      } finally {
        if (active) setAuthChecking(false);
      }
    }

    checkAuthentication();

    return () => {
      active = false;
    };
  }, [router]);

  if (authChecking) {
    return (
      <section className="bg-black py-20 min-h-screen">
        <div className="body flex min-h-[40vh] items-center justify-center">
          <LoaderCircle size={28} className="animate-spin text-white" />
        </div>
      </section>
    );
  }

  if (!authenticated) {
    return null;
  }

  async function handleLogout() {
    if (logoutLoading) return;
    if (!window.confirm("Are you sure you want to sign out?")) return;

    setLogoutLoading(true);

    try {
      const result = await Logout();

      if (!result.success) {
        window.alert(result.message || "Unable to log out. Please try again.");
        return;
      }

      window.dispatchEvent(new Event("cinevo-auth-updated"));
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout Error:", error);
      window.alert("Unable to log out. Please try again.");
    } finally {
      setLogoutLoading(false);
    }
  }

  return (
    <section className="bg-black py-20 min-h-screen">
      <div className="body">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Sidebar */}
          <div className="min-w-0 px-2 py-3 lg:col-span-2 lg:py-8">
            <ul className="flex gap-2 overflow-x-auto px-2 py-2 lg:block lg:space-y-4 lg:overflow-visible">
              {accountLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;

                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-l-md border-s-[7px] p-3 text-white text-[15px] duration-200 lg:gap-5 ${
                        isActive
                          ? "active-Link border-white"
                          : "border-transparent hover:border-white"
                      }`}
                    >
                      <Icon
                        size={20}
                      />
                      {link.title}
                    </Link>
                  </li>
                );
              })}

              <li>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleLogout}
                  disabled={logoutLoading}
                  className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-l-md border-0 border-s-[7px] border-transparent p-3 text-white text-[15px] duration-200 hover:border-white hover:bg-transparent hover:text-white lg:gap-5"
                >
                  {logoutLoading ? (
                    <LoaderCircle size={20} className="animate-spin" />
                  ) : (
                    <LogOut size={20} />
                  )}
                  {logoutLoading ? "Logging out..." : "Logout"}
                </Button>
              </li>
            </ul>
          </div>

          {/* Dynamic Content */}
          <div className="min-w-0 px-2 pb-8 sm:px-4 lg:col-span-10 lg:px-6">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}