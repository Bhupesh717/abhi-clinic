"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { addDays, format, isBefore, startOfToday } from "date-fns";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { clinicServices } from "@/lib/services-data";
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
type Patient = { name: string; phone: string; email: string; note: string };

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
  const [service, setService] = useState(
    initialService && services.includes(initialService)
      ? initialService
      : services[0],
  );
  const selectedServiceInfo = clinicServices.find(
    (item) => item.title === service,
  );
  const [mode, setMode] = useState("Online consultation");
  const activeSlots =
    mode === "Online consultation" ? onlineTimeSlots : clinicTimeSlots;
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState("");
  const [step, setStep] = useState(1);
  const [patient, setPatient] = useState<Patient>();
  const today = startOfToday();
  const minDate = addDays(today, 1);
  const stepAnimation = reducedMotion
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -10 },
      };

  function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setPatient({
      name: String(values.get("name") || ""),
      phone: String(values.get("phone") || ""),
      email: String(values.get("email") || ""),
      note: String(values.get("note") || ""),
    });
    setStep(3);
  }

  return (
    <section className="container mx-auto px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <Card className="overflow-hidden rounded-[1.75rem] border-border/80 shadow-[0_20px_70px_-40px_rgba(29,69,52,0.25)]">
        <CardHeader className="border-b border-border px-5 py-6 sm:px-8">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
              <CalendarDays className="size-5" />
            </span>
            <div>
              <CardTitle className="font-serif text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
                Schedule your consultation
              </CardTitle>
              <CardDescription className="mt-1.5">
                Choose an available date and time for your visit with Dr.
                Abhishek Kaushik.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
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
                          onClick={() => setSelectedTime(time)}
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
                      {selectedServiceInfo && (
                        <span className="mt-1 inline-block w-fit rounded-full bg-[#f5ebd2] px-2.5 py-0.5 text-[11px] font-semibold text-[#7d5812]">
                          Fee: {selectedServiceInfo.feeLabel}
                        </span>
                      )}
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                      <Field>
                        <FieldLabel htmlFor="service-select">
                          Select a service
                        </FieldLabel>
                        <select
                          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          id="service-select"
                          onChange={(event) => setService(event.target.value)}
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
                              setMode(values[0]);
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
                        onClick={() => setStep(2)}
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
                <Card className="mb-6 rounded-xl bg-muted/25 shadow-none">
                  <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                    <div>
                      <p className="font-semibold text-primary">{service}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {selectedDate &&
                          format(selectedDate, "EEEE, d MMMM yyyy")}{" "}
                        · {selectedTime} IST
                      </p>
                    </div>
                    <Badge variant="secondary">{mode} · 30 min</Badge>
                  </CardContent>
                </Card>
                <FieldSet>
                  <FieldLegend>Patient information</FieldLegend>
                  <FieldDescription>
                    Share your contact details so the clinic can confirm your
                    request.
                  </FieldDescription>
                  <FieldGroup className="mt-5 grid gap-x-5 gap-y-4 sm:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="patient-name">Full name</FieldLabel>
                      <Input
                        autoComplete="name"
                        id="patient-name"
                        name="name"
                        placeholder="Your full name"
                        required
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
                        pattern="[+0-9() -]{8,18}"
                        placeholder="+91 98765 43210"
                        required
                        type="tel"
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
                        placeholder="you@example.com"
                        required
                        type="email"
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
                        className="min-h-24"
                        id="patient-note"
                        name="note"
                        placeholder="Please avoid sharing urgent or sensitive medical details here."
                      />
                    </Field>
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
                        The clinic may contact me about this appointment
                        request. I understand this is not emergency care.
                      </FieldLabel>
                    </Field>
                  </FieldGroup>
                </FieldSet>
                <div className="mt-7 flex items-center justify-between gap-3">
                  <Button
                    onClick={() => setStep(1)}
                    type="button"
                    variant="outline"
                  >
                    <ArrowLeft data-icon="inline-start" /> Back
                  </Button>
                  <Button className="rounded-full px-5" type="submit">
                    Request appointment <ArrowRight data-icon="inline-end" />
                  </Button>
                </div>
              </form>
            </motion.div>
          )}
          {step === 3 && (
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
                  Thanks, {patient?.name.split(" ")[0]}.
                </h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  Your appointment request is ready. In a live booking system,
                  the clinic would confirm availability and send a calendar
                  invitation.
                </p>
                <Card className="mt-7 text-left shadow-none">
                  <CardHeader>
                    <CardTitle className="text-base">
                      Appointment summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3 text-sm">
                    <p className="font-semibold text-primary">{service}</p>
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <CalendarDays className="size-4" />
                      {selectedDate &&
                        format(selectedDate, "EEEE, d MMMM yyyy")}
                    </p>
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <Clock3 className="size-4" />
                      {selectedTime} IST · {mode}
                    </p>
                    <p className="border-t border-border pt-3 text-muted-foreground">
                      Confirmation details for {patient?.email}
                    </p>
                  </CardContent>
                </Card>
                <p className="mt-5 text-xs leading-5 text-muted-foreground">
                  This preview does not save or send patient details, reserve
                  calendar availability, or create a Google Meet link. Those
                  need a secure backend and calendar integration.
                </p>
                <Button
                  className="mt-6 rounded-full"
                  onClick={() => {
                    setStep(1);
                    setSelectedDate(undefined);
                    setSelectedTime("");
                  }}
                  type="button"
                >
                  Book another appointment
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </section>
  );
}
