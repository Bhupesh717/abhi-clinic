"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import Image from "next/image";
import { fetchPublicSettings, type WebsiteSettingsMap } from "@/lib/admin";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

export default function WhatsAppWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState<WebsiteSettingsMap>({});

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    let active = true;
    fetchPublicSettings()
      .then((s) => {
        if (active) setSettings(s);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const rawNumber = (settings.whatsapp_number || "919352015670").replace(
    /\D/g,
    "",
  );
  const whatsappNumber = rawNumber || "919352015670";
  const clinicName = settings.site_name || "Dr. Abhishek Family Clinic";
  const chatMessage = `Hello ${clinicName}, I would like to book a consultation or ask a question.`;
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(chatMessage)}`;

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.92 }}
            transition={{ duration: 0.2 }}
            className="mb-4 w-72 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl sm:w-80"
          >
            {/* Branded Clinic Header */}
            <div className="flex flex-col items-center bg-primary px-6 py-5 text-center text-primary-foreground">
              <div className="relative size-16 overflow-hidden rounded-full bg-white p-0.5 ring-2 ring-[#d8b155]/70">
                <Image
                  src="/logo.png"
                  alt={clinicName}
                  fill
                  sizes="64px"
                  className="object-contain"
                />
              </div>
              <p className="mt-3 font-serif text-lg font-semibold leading-tight">
                {clinicName}
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-[#f0d890]">
                Ridhi Sidhi Homeo Clinic · Jaipur
              </p>
            </div>

            {/* Content Area */}
            <div className="p-5 text-center">
              <h3 className="font-serif text-xl font-semibold text-primary">
                Need Consultation Help?
              </h3>
              <p className="mt-2 mb-5 text-xs leading-5 text-muted-foreground">
                Message our clinic desk on WhatsApp for appointment timings,
                online video consultations, or clinic directions.
              </p>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-primary hover:shadow-lg"
              >
                <WhatsAppIcon className="size-5" />
                Chat on WhatsApp
              </a>

              <p className="mt-3 text-[11px] text-muted-foreground">
                Urgent WhatsApp Support · 24×7 ·{" "}
                {settings.contact_phone || "09352015670"}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition-transform hover:scale-105 hover:bg-[#20bd5a] active:scale-95"
        aria-label="Toggle WhatsApp Chat"
        type="button"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X className="size-6" />
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <WhatsAppIcon className="size-7" />
            </motion.div>
          )}
        </AnimatePresence>
      </button>
    </div>
  );
}
