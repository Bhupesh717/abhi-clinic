"use client";

import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { globalLoader } from "@/lib/loader";
import { cn } from "@/lib/utils";

export function BrandedLoaderVisual({
  label = "Loading...",
}: {
  label?: string;
}) {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#faf8f2]/88 backdrop-blur-md transition-opacity duration-300"
      role="status"
    >
      <div className="relative flex size-32 items-center justify-center">
        {/* Outer rotating gold & primary ring */}
        <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-primary/15 border-t-primary border-r-[#d8b155]" />
        {/* Subtle inner counter ring */}
        <span
          className="absolute inset-2.5 animate-spin rounded-full border-2 border-transparent border-b-[#d8b155]/80"
          style={{ animationDirection: "reverse", animationDuration: "1.4s" }}
        />
        {/* Clinic Favicon Center (Transparent & Larger) */}
        <div className="relative size-22">
          <Image
            alt="Dr. Abhishek Family Clinic"
            className="object-contain"
            fill
            priority
            sizes="88px"
            src="/loader-icon.png"
          />
        </div>
      </div>

      <div className="mt-5 text-center">
        <p className="font-serif text-2xl font-semibold tracking-wide text-primary">
          Ridhi Sidhi Homeo Clinic
        </p>
        <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9c721f]">
          Gentle, Personalized Homeopathic Care · Since 2009
        </p>
        <span className="sr-only">{label}</span>
      </div>
    </div>
  );
}

export function GlobalLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams?.toString() || "";

  const storeActive = useSyncExternalStore(
    globalLoader.subscribe,
    globalLoader.getSnapshot,
    () => true,
  );

  const [visible, setVisible] = useState(true);

  // 1. Wait until initial document + all page assets + initial API calls are ready
  useEffect(() => {
    let settledTimer: ReturnType<typeof setTimeout> | null = null;

    const markReady = () => {
      if (settledTimer) clearTimeout(settledTimer);
      // Small settle window so child useEffect API calls are captured before hiding
      settledTimer = setTimeout(() => {
        globalLoader.setPageLoading(false);
      }, 180);
    };

    if (document.readyState === "complete") {
      markReady();
    } else {
      window.addEventListener("load", markReady, { once: true });
    }

    return () => {
      if (settledTimer) clearTimeout(settledTimer);
      window.removeEventListener("load", markReady);
    };
  }, []);

  // 2. When pathname or query params change, settle after new page's effects mount
  useEffect(() => {
    const timer = setTimeout(() => {
      globalLoader.setPageLoading(false);
    }, 220);
    return () => clearTimeout(timer);
  }, [pathname, searchKey]);

  // 3. Intercept internal link clicks to trigger loader immediately during route transitions
  useEffect(() => {
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = (event.target as HTMLElement | null)?.closest("a");
      if (!target) return;
      if (target.target === "_blank" || target.hasAttribute("download")) return;

      const href = target.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:")
      ) {
        return;
      }

      try {
        const nextUrl = new URL(target.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        if (
          nextUrl.pathname === window.location.pathname &&
          nextUrl.search === window.location.search
        ) {
          return;
        }

        globalLoader.setPageLoading(true);
        if (fallbackTimer) clearTimeout(fallbackTimer);
        fallbackTimer = setTimeout(() => {
          globalLoader.setPageLoading(false);
        }, 6000);
      } catch {
        // ignore invalid URLs
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, []);

  // 4. Smoothly hold visibility briefly on exit so consecutive API calls don't flicker
  useEffect(() => {
    if (storeActive) {
      setVisible(true);
      return;
    }
    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, 180);
    return () => clearTimeout(hideTimer);
  }, [storeActive]);

  if (!visible) return null;

  return (
    <div
      className={cn(
        "transition-opacity duration-200",
        storeActive ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <BrandedLoaderVisual label="Preparing your experience..." />
    </div>
  );
}
