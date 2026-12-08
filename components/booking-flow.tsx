"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { addDays, format, isBefore, startOfToday } from "date-fns";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  FileText,
  IndianRupee,
  Loader2,
  Paperclip,
  Search,
  Upload,
  UserCheck,
  Video,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSet,
  FieldLegend,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ApiError } from "@/lib/api";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { fetchCurrentUser, type AuthUser } from "@/lib/auth";
import {
  createBooking,
  formatFileSize,
  openMedicalHistoryFile,
  trackBooking,
  type BookingRecord,
  type BookingStatus,
} from "@/lib/bookings";
import { clinicServices, getServiceFeeInfo } from "@/lib/services-data";
import { cn } from "@/lib/utils";

const clinicTimeSlots = [
  "10:00 am",
  "10:30 am",
  "11:00 am",
  "11:30 am",
  "12:00 pm",
  "12:30 pm",
];

const onlineTimeSlots = [
  "10:00 am",
  "11:00 am",
  "12:00 pm",
  "1:00 pm",
  "2:00 pm",
  "3:00 pm",
  "4:00 pm",
  "5:00 pm",
  "6:00 pm",
  "7:00 pm",
  "8:00 pm",
  "9:00 pm",
];
const services = [
  ...clinicServices.map((item) => item.title),
  "Heart & Lifestyle Care",
];

const statusBadgeStyles: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-900 border-amber-200",
  confirmed: "bg-emerald-100 text-emerald-900 border-emerald-200",
  completed: "bg-sky-100 text-sky-900 border-sky-200",
  cancelled: "bg-rose-100 text-rose-900 border-rose-200",
};

function Stepper({ current }: { current: number }) {
  const labels = ["Choose a time", "Your details", "Confirmation"];
  return (
    <ol
      aria-label="Booking progress"
      className="grid grid-cols-3 border-b border-border bg-muted/30 px-5 py-4 sm:px-8"
    >
      {labels.map((label, index) => {
        const step = index + 1;
        return (
          <li
            className={cn(
              "flex items-center gap-2 text-[11px] sm:text-xs",
              current === step
                ? "font-semibold text-primary"
                : "text-muted-foreground",
            )}
            key={label}
          >
            <span
              aria-current={current === step ? "step" : undefined}
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-full border text-xs",
                current >= step
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background",
              )}
            >
              {current > step ? <Check className="size-3.5" /> : step}
            </span>
            <span className="hidden sm:inline">{label}</span>
            {step < labels.length && (
              <span className="ml-auto hidden h-px w-5 bg-border sm:block md:w-12" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function BookingFlow() {
  const searchParams = useSearchParams();
  const reducedMotion = useReducedMotion();
  const initialService = searchParams.get("service");
  const initialTab = searchParams.get("tab") === "track" ? "track" : "book";

  const [activeTab, setActiveTab] = useState<"book" | "track">(initialTab);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);

  const [service, setService] = useState(
    initialService && services.includes(initialService)
      ? initialService
      : services[0],
  );
  const servicePricing = getServiceFeeInfo(service);
  const [mode, setMode] = useState<
    "Online consultation" | "In-clinic consultation"
  >("Online consultation");
  const activeSlots =
    mode === "Online consultation" ? onlineTimeSlots : clinicTimeSlots;
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState("");
  const [step, setStep] = useState(1);

  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [patientNote, setPatientNote] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [medicalFiles, setMedicalFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<BookingRecord | null>(null);

  // Track Booking state
  const [trackCode, setTrackCode] = useState(searchParams.get("code") || "");
  const [trackEmail, setTrackEmail] = useState("");
  const [tracking, setTracking] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackedBooking, setTrackedBooking] = useState<BookingRecord | null>(
    null,
  );

  const today = startOfToday();
  const minDate = addDays(today, 1);
  const stepAnimation = reducedMotion
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -10 },
      };

  useEffect(() => {
    void trackAnalyticsEvent({
      event_type: "booking_start",
      page_path: "/booking",
      page_title: "Book Appointment",
    });

    fetchCurrentUser().then((user) => {
      if (user) {
        setAuthUser(user);
        setPatientName((prev) => prev || user.name);
        setPatientEmail((prev) => prev || user.email);
        setPatientPhone((prev) => prev || user.phone || "");
        setTrackEmail((prev) => prev || user.email);
      }
    });
  }, []);

  function handleMedicalFilesChange(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;

    const allowedExtensions = ["pdf", "jpg", "jpeg", "png", "webp"];
    const maxFileSizeBytes = 10 * 1024 * 1024;
    const maxFiles = 5;

    const nextFiles = [...medicalFiles];
    let errorMsg: string | null = null;

    for (const file of Array.from(fileList)) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      if (!allowedExtensions.includes(ext)) {
        errorMsg =
          "Only PDF, JPG, JPEG, PNG, or WEBP files are allowed for medical records.";
        continue;
      }
      if (file.size > maxFileSizeBytes) {
        errorMsg = `"${file.name}" exceeds the 10 MB file size limit.`;
        continue;
      }
      if (nextFiles.length >= maxFiles) {
        errorMsg = `You can upload up to ${maxFiles} medical documents per booking.`;
        break;
      }
      const alreadyAdded = nextFiles.some(
        (existing) =>
          existing.name === file.name && existing.size === file.size,
      );
      if (!alreadyAdded) {
        nextFiles.push(file);
      }
    }

    setFileError(errorMsg);
    setMedicalFiles(nextFiles);
  }

  function removeMedicalFile(index: number) {
    setMedicalFiles((prev) => prev.filter((_, i) => i !== index));
    setFileError(null);
  }

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedDate || !selectedTime) return;

    setSubmitError(null);
    setSubmitting(true);

    try {
      const res = await createBooking({
        service_name: service,
        consultation_mode: mode,
        consultation_fee: servicePricing.feeAmount,
        appointment_date: format(selectedDate, "yyyy-MM-dd"),
        appointment_time: selectedTime,
        guest_name: patientName.trim(),
        guest_email: patientEmail.trim(),
        guest_phone: patientPhone.trim(),
        notes: patientNote.trim() || undefined,
        medical_history: medicalHistory.trim() || undefined,
        medical_history_files:
          medicalFiles.length > 0 ? medicalFiles : undefined,
      });
      setConfirmedBooking(res.booking);
      setStep(3);
      void trackAnalyticsEvent({
        event_type: "booking_submitted",
        page_path: "/booking",
        page_title: "Booking Confirmed",
        metadata: {
          service_name: service,
          consultation_mode: mode,
          consultation_fee: res.booking.consultation_fee,
          booking_type: res.booking.booking_type,
        },
      });
    } catch (err) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : "Could not complete booking. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTrackSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTrackError(null);
    setTrackedBooking(null);
    setTracking(true);

    try {
      const res = await trackBooking(trackCode, trackEmail);
      setTrackedBooking(res.booking);
    } catch (err) {
      setTrackError(
        err instanceof ApiError
          ? err.message
          : "Could not find a booking matching those details.",
      );
    } finally {
      setTracking(false);
    }
  }

  return (
    <section className="container mx-auto px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <Card className="overflow-hidden rounded-[1.75rem] border-border/80 shadow-[0_20px_70px_-40px_rgba(29,69,52,0.25)]">
        <CardHeader className="border-b border-border px-5 py-6 sm:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                <CalendarDays className="size-5" />
              </span>
              <div>
                <CardTitle className="font-serif text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
                  Schedule your consultation
                </CardTitle>
                <CardDescription className="mt-1.5">
                  Book as a guest or registered patient — no advance payment
                  required.
                </CardDescription>
              </div>
            </div>

            <div className="inline-flex rounded-full border border-border bg-muted/50 p-1">
              <button
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                  activeTab === "book"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-primary",
                )}
                onClick={() => setActiveTab("book")}
                type="button"
              >
                Book Appointment
              </button>
              <button
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                  activeTab === "track"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-primary",
                )}
                onClick={() => setActiveTab("track")}
                type="button"
              >
                Track Booking
              </button>
            </div>
          </div>
        </CardHeader>

        {activeTab === "track" ? (
          <div className="mx-auto max-w-2xl px-5 py-8 sm:px-8 sm:py-10">
            <div className="mb-6">
              <h2 className="font-serif text-2xl font-semibold text-primary">
                Track a Guest or Patient Booking
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Enter your booking reference code (e.g.{" "}
                <span className="font-mono text-foreground">BK-2026-1234</span>)
                and the email address used during booking.
              </p>
            </div>

            <form
              className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]"
              onSubmit={handleTrackSubmit}
            >
              <Input
                aria-label="Booking Code"
                className="font-mono uppercase"
                onChange={(e) => setTrackCode(e.target.value)}
                placeholder="BK-2026-XXXX"
                required
                value={trackCode}
              />
              <Input
                aria-label="Email Address"
                onChange={(e) => setTrackEmail(e.target.value)}
                placeholder="you@example.com"
                required
                type="email"
                value={trackEmail}
              />
              <Button
                className="rounded-full px-5"
                disabled={tracking}
                type="submit"
              >
                {tracking ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <>
                    <Search className="size-4" /> Check Status
                  </>
                )}
              </Button>
            </form>

            {trackError && (
              <div className="mt-5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
                {trackError}
              </div>
            )}

            {trackedBooking && (
              <Card className="mt-6 rounded-2xl border-border bg-muted/25 shadow-none">
                <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
                  <div>
                    <p className="font-mono text-xs font-semibold text-muted-foreground">
                      {trackedBooking.booking_code}
                    </p>
                    <CardTitle className="mt-1 text-lg text-primary">
                      {trackedBooking.service_name}
                    </CardTitle>
                  </div>
                  <Badge
                    className={cn(
                      "capitalize",
                      statusBadgeStyles[trackedBooking.status],
                    )}
                    variant="outline"
                  >
                    {trackedBooking.status}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <p>
                    <strong className="text-foreground">Patient:</strong>{" "}
                    {trackedBooking.guest_name} ({trackedBooking.booking_type})
                  </p>
                  <p>
                    <strong className="text-foreground">Date & Time:</strong>{" "}
                    {trackedBooking.appointment_date} ·{" "}
                    {trackedBooking.appointment_time} IST
                  </p>
                  <p>
                    <strong className="text-foreground">Mode:</strong>{" "}
                    {trackedBooking.consultation_mode}
                  </p>
                  <p>
                    <strong className="text-foreground">
                      Consultation Fee:
                    </strong>{" "}
                    ₹{trackedBooking.consultation_fee}
                    {trackedBooking.fee_label
                      ? ` (${trackedBooking.fee_label})`
                      : ""}{" "}
                    ·{" "}
                    <span className="font-medium text-amber-800">
                      Pay at clinic / Pay later
                    </span>
                  </p>
                  {trackedBooking.notes && (
                    <p>
                      <strong className="text-foreground">Notes:</strong>{" "}
                      {trackedBooking.notes}
                    </p>
                  )}
                  {trackedBooking.medical_history && (
                    <p>
                      <strong className="text-foreground">
                        Medical History:
                      </strong>{" "}
                      {trackedBooking.medical_history}
                    </p>
                  )}
                  {trackedBooking.medical_history_files?.length > 0 && (
                    <div className="pt-1">
                      <strong className="text-foreground">
                        Attached Reports:
                      </strong>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {trackedBooking.medical_history_files.map((file) => (
                          <button
                            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-primary hover:bg-muted"
                            key={`${file.index}-${file.name}`}
                            onClick={() =>
                              void openMedicalHistoryFile({
                                scope: "track",
                                bookingCode: trackedBooking.booking_code,
                                email: trackEmail,
                                fileIndex: file.index,
                                fileName: file.name,
                                fileType: "medical_history",
                              })
                            }
                            type="button"
                          >
                            <Paperclip className="size-3" />
                            {file.name} ({formatFileSize(file.size)})
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {(trackedBooking.admin_report_text ||
                    trackedBooking.admin_report_files?.length > 0) && (
                    <div className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
                      <p className="font-semibold text-emerald-900">
                        Doctor&apos;s Consultation Report
                      </p>
                      {trackedBooking.admin_report_text && (
                        <p className="mt-1 whitespace-pre-line">
                          {trackedBooking.admin_report_text}
                        </p>
                      )}
                      {trackedBooking.admin_report_files?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {trackedBooking.admin_report_files.map((file) => (
                            <button
                              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-white px-3 py-1 text-xs font-medium text-emerald-900 hover:bg-emerald-100/60"
                              key={`tracked-rep-${file.index}-${file.name}`}
                              onClick={() =>
                                void openMedicalHistoryFile({
                                  scope: "track",
                                  bookingCode: trackedBooking.booking_code,
                                  email: trackEmail,
                                  fileIndex: file.index,
                                  fileName: file.name,
                                  fileType: "admin_report",
                                })
                              }
                              type="button"
                            >
                              <FileText className="size-3" />
                              {file.name} ({formatFileSize(file.size)})
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            <div className="mt-6 rounded-xl border border-border bg-muted/20 p-4 text-xs text-muted-foreground">
              Tip: If you{" "}
              <Link
                className="font-semibold text-primary hover:underline"
                href="/login"
              >
                sign in with Email + OTP
              </Link>{" "}
              using the same email, all your past guest bookings will
              automatically sync to your My Bookings dashboard.
            </div>
          </div>
        ) : (
          <>
            <Stepper current={step} />
            <AnimatePresence mode="wait" initial={false}>
              {step === 1 && (
                <motion.div
                  key="choose-time"
                  {...stepAnimation}
                  transition={{ duration: reducedMotion ? 0.15 : 0.24 }}
                >
                  <div className="grid gap-7 p-5 sm:p-8 lg:grid-cols-[1fr_0.9fr_0.82fr]">
                    <section aria-labelledby="choose-date-title">
                      <div className="mb-3 flex items-center justify-between">
                        <h2
                          className="text-sm font-semibold text-primary"
                          id="choose-date-title"
                        >
                          Select a date
                        </h2>
                        <span className="text-[10px] text-muted-foreground">
                          India Standard Time
                        </span>
                      </div>
                      <Calendar
                        aria-label="Choose consultation date"
                        className="mx-auto rounded-xl border border-border/80 bg-background p-3 [--cell-size:--spacing(9)] sm:[--cell-size:--spacing(10)]"
                        disabled={(date) =>
                          isBefore(date, minDate) || date.getDay() === 0
                        }
                        mode="single"
                        onSelect={(date) => {
                          setSelectedDate(date);
                          setSelectedTime("");
                        }}
                        selected={selectedDate}
                      />
                      <p className="mt-3 text-center text-xs text-muted-foreground">
                        Sunday appointments are unavailable.
                      </p>
                    </section>
                    <section aria-labelledby="times-title">
                      <div className="mb-3">
                        <h2
                          className="text-sm font-semibold text-primary"
                          id="times-title"
                        >
                          Available times
                        </h2>
                        <p
                          aria-live="polite"
                          className="mt-1 text-xs text-muted-foreground"
                        >
                          {selectedDate
                            ? format(selectedDate, "EEEE, d MMMM")
                            : "Select a date to see times"}
                        </p>
                      </div>
                      {selectedDate ? (
                        <div className="grid grid-cols-2 gap-2">
                          {activeSlots.map((time) => (
                            <Button
                              aria-pressed={selectedTime === time}
                              className={cn(
                                "h-10 rounded-full text-xs",
                                selectedTime === time &&
                                  "bg-primary text-primary-foreground",
                              )}
                              key={time}
                              onClick={() => {
                                setSelectedTime(time);
                                void trackAnalyticsEvent({
                                  event_type: "booking_step_1",
                                  page_path: "/booking",
                                  metadata: {
                                    service_name: service,
                                    consultation_mode: mode,
                                    time,
                                  },
                                });
                              }}
                              type="button"
                              variant={
                                selectedTime === time ? "default" : "outline"
                              }
                            >
                              {time}
                            </Button>
                          ))}
                        </div>
                      ) : (
                        <div className="grid min-h-44 place-items-center rounded-xl border border-dashed border-border px-5 text-center text-xs leading-5 text-muted-foreground">
                          Available appointment times will appear here after you
                          choose a date.
                        </div>
                      )}
                    </section>
                    <aside aria-label="Selected service" className="lg:pl-1">
                      <h2 className="mb-3 text-sm font-semibold text-primary">
                        Service details
                      </h2>
                      <Card className="rounded-xl bg-muted/30 shadow-none">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base font-semibold">
                            {service}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-1.5">
                            <Video className="size-3.5" /> {mode} · 30 minutes
                          </CardDescription>
                          <span className="mt-1 inline-block w-fit rounded-full bg-[#f5ebd2] px-2.5 py-0.5 text-[11px] font-semibold text-[#7d5812]">
                            Fee: {servicePricing.feeLabel} (Pay at clinic)
                          </span>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4">
                          <Field>
                            <FieldLabel htmlFor="service-select">
                              Select a service
                            </FieldLabel>
                            <select
                              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              id="service-select"
                              onChange={(event) =>
                                setService(event.target.value)
                              }
                              value={service}
                            >
                              {services.map((item) => (
                                <option key={item} value={item}>
                                  {item}
                                </option>
                              ))}
                            </select>
                          </Field>
                          <div>
                            <p className="mb-2 text-xs font-medium text-foreground/80">
                              Consultation type
                            </p>
                            <ToggleGroup
                              aria-label="Consultation type"
                              className="w-full"
                              onValueChange={(values) => {
                                if (values[0]) {
                                  setMode(
                                    values[0] as
                                      | "Online consultation"
                                      | "In-clinic consultation",
                                  );
                                  setSelectedTime("");
                                }
                              }}
                              spacing={2}
                              value={[mode]}
                            >
                              <ToggleGroupItem
                                className="h-9 flex-1 text-xs"
                                value="Online consultation"
                              >
                                Online
                              </ToggleGroupItem>
                              <ToggleGroupItem
                                className="h-9 flex-1 text-xs"
                                value="In-clinic consultation"
                              >
                                In clinic
                              </ToggleGroupItem>
                            </ToggleGroup>
                          </div>
                          <p className="text-xs leading-5 text-muted-foreground">
                            Dr. Abhishek Kaushik · Mahesh Nagar, Jaipur
                            <br />
                            {mode === "Online consultation"
                              ? "Online timings: 10:00 AM – 10:00 PM IST"
                              : "Clinic timings: 10:00 AM – 1:00 PM IST"}
                            <br />
                            Urgent WhatsApp: 09352015670 (24×7)
                          </p>
                        </CardContent>
                        <CardFooter className="border-0 bg-transparent px-4 pb-4 pt-0">
                          <Button
                            className="h-10 w-full rounded-full"
                            disabled={!selectedDate || !selectedTime}
                            onClick={() => {
                              void trackAnalyticsEvent({
                                event_type: "booking_step_2",
                                page_path: "/booking",
                                metadata: { service_name: service, consultation_mode: mode },
                              });
                              setStep(2);
                            }}
                            type="button"
                          >
                            Continue <ArrowRight data-icon="inline-end" />
                          </Button>
                        </CardFooter>
                      </Card>
                    </aside>
                  </div>
                </motion.div>
              )}
              {step === 2 && (
                <motion.div
                  key="your-details"
                  {...stepAnimation}
                  transition={{ duration: reducedMotion ? 0.15 : 0.24 }}
                >
                  <form
                    className="mx-auto max-w-3xl px-5 py-7 sm:px-8 sm:py-9"
                    onSubmit={submitBooking}
                  >
                    <Card className="mb-5 rounded-xl border-primary/15 bg-muted/25 shadow-none">
                      <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                        <div>
                          <p className="font-semibold text-primary">{service}</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {selectedDate &&
                              format(selectedDate, "EEEE, d MMMM yyyy")}{" "}
                            · {selectedTime} IST
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <Badge variant="secondary">{mode} · 30 min</Badge>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#f5ebd2] px-2.5 py-0.5 text-[11px] font-semibold text-[#7d5812]">
                              Fee: {servicePricing.feeLabel}
                            </span>
                          </div>
                        </div>
                        <div className="rounded-xl border border-[#e3d3aa] bg-[#faf4e4] px-4 py-2.5 text-left sm:text-right">
                          <p className="text-[11px] font-medium uppercase tracking-wider text-[#7d5812]">
                            Consultation Fee
                          </p>
                          <p className="mt-0.5 flex items-center gap-0.5 text-xl font-bold text-primary sm:justify-end">
                            <IndianRupee className="size-4" />
                            {servicePricing.feeAmount}
                          </p>
                          <p className="text-[11px] text-[#7d5812]">
                            Pay at clinic / Pay later
                          </p>
                        </div>
                      </CardContent>
                    </Card>

                    {authUser ? (
                      <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
                        <UserCheck className="size-4 shrink-0" />
                        <span>
                          Signed in as <strong>{authUser.name}</strong> (
                          {authUser.email}). This booking will be linked to your
                          patient account.
                        </span>
                      </div>
                    ) : (
                      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
                        <span>
                          Booking as <strong>Guest</strong> — you’ll receive a
                          Booking Code to track status anytime.
                        </span>
                        <Link
                          className="font-semibold text-primary hover:underline"
                          href="/login"
                        >
                          Sign in with Email OTP →
                        </Link>
                      </div>
                    )}

                    {submitError && (
                      <div className="mb-5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
                        {submitError}
                      </div>
                    )}

                    <FieldSet>
                      <FieldLegend>Patient information</FieldLegend>
                      <FieldDescription>
                        Share your contact details and optional medical history
                        to book your appointment.
                      </FieldDescription>
                      <FieldGroup className="mt-5 grid gap-x-5 gap-y-4 sm:grid-cols-2">
                        <Field>
                          <FieldLabel htmlFor="patient-name">
                            Full name
                          </FieldLabel>
                          <Input
                            autoComplete="name"
                            id="patient-name"
                            name="name"
                            onChange={(e) => setPatientName(e.target.value)}
                            placeholder="Your full name"
                            required
                            value={patientName}
                          />
                        </Field>
                        <Field>
                          <FieldLabel htmlFor="patient-phone">
                            Phone number
                          </FieldLabel>
                          <Input
                            autoComplete="tel"
                            id="patient-phone"
                            name="phone"
                            onChange={(e) => setPatientPhone(e.target.value)}
                            pattern="[+0-9() -]{8,18}"
                            placeholder="+91 98765 43210"
                            required
                            type="tel"
                            value={patientPhone}
                          />
                        </Field>
                        <Field className="sm:col-span-2">
                          <FieldLabel htmlFor="patient-email">
                            Email address
                          </FieldLabel>
                          <Input
                            autoComplete="email"
                            id="patient-email"
                            name="email"
                            onChange={(e) => setPatientEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                            type="email"
                            value={patientEmail}
                          />
                        </Field>
                        <Field className="sm:col-span-2">
                          <FieldLabel htmlFor="patient-note">
                            Anything you’d like the doctor to know?{" "}
                            <span className="font-normal text-muted-foreground">
                              (optional)
                            </span>
                          </FieldLabel>
                          <Textarea
                            className="min-h-20"
                            id="patient-note"
                            name="note"
                            onChange={(e) => setPatientNote(e.target.value)}
                            placeholder="Share current symptoms, preferred call window, or questions."
                            value={patientNote}
                          />
                        </Field>

                        <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-4 sm:col-span-2">
                          <div>
                            <h3 className="text-sm font-semibold text-primary">
                              Previous Medical History{" "}
                              <span className="font-normal text-muted-foreground">
                                (optional)
                              </span>
                            </h3>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              Add details about past diagnoses, ongoing
                              medicines, or upload old reports & prescriptions so
                              Dr. Abhishek can review them before your visit.
                            </p>
                          </div>

                          <Field>
                            <FieldLabel htmlFor="medical-history-text">
                              Past Medical History / Medications
                            </FieldLabel>
                            <Textarea
                              className="min-h-24 bg-background"
                              id="medical-history-text"
                              name="medical_history"
                              onChange={(e) =>
                                setMedicalHistory(e.target.value)
                              }
                              placeholder="e.g., Diabetes since 2021, taking Metformin 500mg, past ECG or blood report findings, allergies..."
                              value={medicalHistory}
                            />
                          </Field>

                          <Field>
                            <FieldLabel htmlFor="medical-history-files">
                              Upload Reports or Prescriptions (PDF, JPG, PNG,
                              WEBP · up to 5 files, max 10 MB each)
                            </FieldLabel>
                            <label
                              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-primary/35 bg-background px-4 py-5 text-center transition-colors hover:border-primary hover:bg-primary/5"
                              htmlFor="medical-history-files"
                            >
                              <span className="grid size-9 place-items-center rounded-full bg-primary/10 text-primary">
                                <Upload className="size-4" />
                              </span>
                              <div className="text-xs">
                                <span className="font-semibold text-primary">
                                  Click to upload medical files
                                </span>{" "}
                                <span className="text-muted-foreground">
                                  (prescriptions, lab reports, scans)
                                </span>
                              </div>
                              <input
                                accept=".pdf,.jpg,.jpeg,.png,.webp"
                                className="sr-only"
                                id="medical-history-files"
                                multiple
                                onChange={(e) => {
                                  handleMedicalFilesChange(e.target.files);
                                  e.target.value = "";
                                }}
                                type="file"
                              />
                            </label>

                            {fileError && (
                              <p className="mt-1.5 text-xs text-destructive">
                                {fileError}
                              </p>
                            )}

                            {medicalFiles.length > 0 && (
                              <ul className="mt-2.5 space-y-2">
                                {medicalFiles.map((file, idx) => (
                                  <li
                                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2 text-xs"
                                    key={`${file.name}-${file.size}-${idx}`}
                                  >
                                    <div className="flex min-w-0 items-center gap-2">
                                      <FileText className="size-4 shrink-0 text-primary" />
                                      <span className="truncate font-medium text-foreground">
                                        {file.name}
                                      </span>
                                      <span className="shrink-0 text-muted-foreground">
                                        ({formatFileSize(file.size)})
                                      </span>
                                    </div>
                                    <button
                                      aria-label={`Remove ${file.name}`}
                                      className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                                      onClick={() => removeMedicalFile(idx)}
                                      type="button"
                                    >
                                      <X className="size-3.5" />
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </Field>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e3d3aa] bg-[#faf4e4]/80 px-4 py-3 text-xs sm:col-span-2">
                          <div>
                            <p className="font-semibold text-primary">
                              Payable Fee: ₹{servicePricing.feeAmount}{" "}
                              <span className="font-normal text-muted-foreground">
                                ({servicePricing.feeLabel})
                              </span>
                            </p>
                            <p className="mt-0.5 text-muted-foreground">
                              Pay at clinic / after slot confirmation — online
                              payment gateway will be added soon.
                            </p>
                          </div>
                          <Badge
                            className="border-[#d4ba77] bg-white text-[#7d5812]"
                            variant="outline"
                          >
                            Pay Later · No Advance Needed
                          </Badge>
                        </div>

                        <Field className="sm:col-span-2" orientation="horizontal">
                          <input
                            className="mt-0.5 size-4 accent-primary"
                            id="booking-consent"
                            name="consent"
                            required
                            type="checkbox"
                          />
                          <FieldLabel
                            className="font-normal leading-5"
                            htmlFor="booking-consent"
                          >
                            The clinic may contact me about this appointment. I
                            understand this is not emergency care.
                          </FieldLabel>
                        </Field>
                      </FieldGroup>
                    </FieldSet>
                    <div className="mt-7 flex items-center justify-between gap-3">
                      <Button
                        disabled={submitting}
                        onClick={() => setStep(1)}
                        type="button"
                        variant="outline"
                      >
                        <ArrowLeft data-icon="inline-start" /> Back
                      </Button>
                      <Button
                        className="rounded-full px-6"
                        disabled={submitting}
                        type="submit"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />{" "}
                            Booking...
                          </>
                        ) : (
                          <>
                            Book Now <ArrowRight data-icon="inline-end" />
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </motion.div>
              )}
              {step === 3 && confirmedBooking && (
                <motion.div
                  key="confirmation"
                  {...stepAnimation}
                  transition={{ duration: reducedMotion ? 0.15 : 0.24 }}
                >
                  <div className="mx-auto max-w-xl px-5 py-10 text-center sm:px-8 sm:py-14">
                    <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary/10 text-primary">
                      <Check className="size-7" />
                    </span>
                    <h2 className="mt-5 font-serif text-3xl text-primary">
                      Appointment Booked,{" "}
                      {confirmedBooking.guest_name.split(" ")[0]}!
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      Save your Booking Code below. Your consultation fee is
                      saved for payment at the clinic — our team will confirm
                      your slot shortly.
                    </p>
                    <Card className="mt-7 text-left shadow-none">
                      <CardHeader className="flex flex-row items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                            Booking Code
                          </p>
                          <CardTitle className="mt-0.5 font-mono text-lg text-primary">
                            {confirmedBooking.booking_code}
                          </CardTitle>
                        </div>
                        <Badge
                          className={cn(
                            "capitalize",
                            statusBadgeStyles[confirmedBooking.status],
                          )}
                          variant="outline"
                        >
                          {confirmedBooking.status}
                        </Badge>
                      </CardHeader>
                      <CardContent className="flex flex-col gap-3 text-sm">
                        <p className="font-semibold text-primary">
                          {confirmedBooking.service_name}
                        </p>
                        <p className="flex items-center gap-2 text-muted-foreground">
                          <CalendarDays className="size-4" />
                          {confirmedBooking.appointment_date}
                        </p>
                        <p className="flex items-center gap-2 text-muted-foreground">
                          <Clock3 className="size-4" />
                          {confirmedBooking.appointment_time} IST ·{" "}
                          {confirmedBooking.consultation_mode}
                        </p>
                        <p className="flex flex-wrap items-center gap-2 text-muted-foreground">
                          <IndianRupee className="size-4" />
                          <span className="font-semibold text-foreground">
                            ₹{confirmedBooking.consultation_fee}
                          </span>
                          {confirmedBooking.fee_label && (
                            <span>({confirmedBooking.fee_label})</span>
                          )}
                          <span className="rounded-full bg-[#f5ebd2] px-2 py-0.5 text-[11px] font-semibold text-[#7d5812]">
                            Pay at clinic / Pay later
                          </span>
                        </p>
                        {(confirmedBooking.medical_history ||
                          confirmedBooking.medical_history_files?.length >
                            0) && (
                          <div className="rounded-lg border border-border bg-muted/20 p-3 text-xs text-muted-foreground">
                            <p className="font-semibold text-foreground">
                              Medical History Saved
                            </p>
                            {confirmedBooking.medical_history && (
                              <p className="mt-1">
                                {confirmedBooking.medical_history}
                              </p>
                            )}
                            {confirmedBooking.medical_history_files?.length >
                              0 && (
                              <p className="mt-1 font-medium text-primary">
                                {confirmedBooking.medical_history_files.length}{" "}
                                medical report(s) attached
                              </p>
                            )}
                          </div>
                        )}
                        <p className="border-t border-border pt-3 text-xs text-muted-foreground">
                          Booked as{" "}
                          <strong className="capitalize">
                            {confirmedBooking.booking_type}
                          </strong>{" "}
                          · Confirmation email: {confirmedBooking.guest_email}
                        </p>
                      </CardContent>
                    </Card>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                      <Button
                        className="rounded-full"
                        onClick={() => {
                          setTrackCode(confirmedBooking.booking_code);
                          setTrackEmail(confirmedBooking.guest_email);
                          setTrackedBooking(confirmedBooking);
                          setActiveTab("track");
                        }}
                        type="button"
                        variant="outline"
                      >
                        Track this booking
                      </Button>
                      {authUser && (
                        <Link
                          className={cn(
                            buttonVariants({ variant: "outline" }),
                            "rounded-full",
                          )}
                          href="/my-bookings"
                        >
                          View My Bookings
                        </Link>
                      )}
                      <Button
                        className="rounded-full"
                        onClick={() => {
                          setStep(1);
                          setSelectedDate(undefined);
                          setSelectedTime("");
                          setPatientNote("");
                          setMedicalHistory("");
                          setMedicalFiles([]);
                          setFileError(null);
                          setConfirmedBooking(null);
                        }}
                        type="button"
                      >
                        Book another appointment
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </Card>
    </section>
  );
}
