"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  CalendarClock,
  LogIn,
  MapPin,
  Menu,
  X,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/heart-lifestyle-care", label: "Heart & Lifestyle Care" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <div className="border-b border-primary/15 bg-primary text-primary-foreground">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-white/90">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 text-[#e6c675]" />
              Mahesh Nagar, Gopal Pura Mode, Jaipur
            </span>
            <span className="hidden items-center gap-1.5 md:inline-flex">
              <CalendarClock className="size-3.5 text-[#e6c675]" />
              Clinic: 10 AM – 1 PM · Online: 10 AM – 10 PM IST
            </span>
            <a
              className="hidden items-center gap-1 text-[#f5df9c] transition-colors hover:text-white lg:inline-flex"
              href="https://wa.me/919352015670"
              rel="noopener noreferrer"
              target="_blank"
            >
              WhatsApp: 09352015670
            </a>
          </div>
          <Link
            className="inline-flex items-center gap-1 font-medium text-[#f5df9c] transition-colors hover:text-white"
            href="/booking"
          >
            Schedule a Consultation <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
        <div className="container mx-auto flex items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
          <Link
            aria-label="Dr. Abhishek Family Physician — Ridhi Sidhi Homeo Clinic Home"
            className="flex shrink-0 items-center"
            href="/"
          >
            <div className="relative size-18 shrink-0 overflow-hidden rounded-full bg-white shadow-xs sm:size-20">
              <Image
                alt="Dr. Abhishek Family Physician Logo"
                className="object-contain"
                fill
                priority
                sizes="(max-width: 640px) 80px, 96px"
                src="/logo.png"
              />
            </div>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 xl:gap-2 lg:flex"
          >
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-foreground/75 hover:bg-muted hover:text-primary",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className={cn(
                buttonVariants({
                  variant: pathname === "/login" ? "secondary" : "outline",
                  size: "sm",
                }),
                "hidden h-9 rounded-full border-primary/20 px-4 text-xs font-semibold text-primary hover:bg-primary/5 lg:inline-flex",
              )}
            >
              <LogIn className="size-3.5" />
              Log In
            </Link>
            <Link
              href="/booking"
              className={cn(
                buttonVariants({ size: "sm" }),
                "hidden h-9 rounded-full px-4 text-xs font-semibold shadow-sm sm:inline-flex",
              )}
            >
              Book Visit <ArrowUpRight className="size-3.5" />
            </Link>
            <Button
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="rounded-full lg:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              size="icon"
              variant="outline"
            >
              {menuOpen ? (
                <X className="size-4" />
              ) : (
                <Menu className="size-4" />
              )}
            </Button>
          </div>
        </div>

        {menuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-border bg-background px-4 py-4 lg:hidden"
          >
            <div className="container mx-auto flex flex-col gap-1">
              {navLinks.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-foreground/80 hover:bg-muted",
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-10 rounded-full border-primary/25 text-primary",
                  )}
                >
                  <LogIn className="size-4" /> Log In
                </Link>
                <Link
                  href="/booking"
                  onClick={() => setMenuOpen(false)}
                  className={cn(buttonVariants(), "h-10 rounded-full")}
                >
                  Book Visit <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
