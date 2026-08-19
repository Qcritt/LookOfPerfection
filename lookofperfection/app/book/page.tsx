"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Service = {
  id: string;
  name: string;
  price: number;
  duration: number;
  category: string;
  deposit_required: boolean;
  deposit_amount: number | null;
  is_active: boolean;
};

type Availability = {
  id: string;
  day: string;
  start_time: string;
  end_time: string;
};

type Appointment = {
  id: string;
  date: string;
  time: string;
  status: string;
  service_id: string | null;
};

const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const shortDayNames = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

function formatMoney(amount: number | null | undefined) {
  if (amount === null || amount === undefined) return "$0";

  return `$${Number(amount).toFixed(2).replace(".00", "")}`;
}

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours && mins) return `${hours} hr ${mins} min`;
  if (hours) return `${hours} hr`;

  return `${mins} min`;
}

function normalizeTime(time: string) {
  return time.slice(0, 5);
}

function timeToMinutes(time: string) {
  const [hour, minute] = normalizeTime(time).split(":").map(Number);

  return hour * 60 + minute;
}

function minutesToTime(totalMinutes: number) {
  const hour = Math.floor(totalMinutes / 60);
  const minute = totalMinutes % 60;

  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(
    2,
    "0"
  )}`;
}

function to12Hour(time24: string) {
  const [hourString, minute] = normalizeTime(time24).split(":");
  const hour = Number(hourString);

  const suffix = hour >= 12 ? "PM" : "AM";
  const twelveHour = hour % 12 || 12;

  return `${twelveHour}:${minute} ${suffix}`;
}

function getLocalToday() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatSelectedDate(dateKey: string) {
  if (!dateKey) return "";

  const date = new Date(`${dateKey}T12:00:00`);

  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function generateSlots(
  startTime: string,
  endTime: string,
  serviceDuration: number
) {
  const slots: string[] = [];

  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);

  let current = start;

  while (current + serviceDuration <= end) {
    slots.push(minutesToTime(current));
    current += 30;
  }

  return slots;
}

export default function BookPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [blockedDates, setBlockedDates] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState("lash");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();

    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");

  const [tip, setTip] = useState("");
  const [payOption, setPayOption] = useState<"deposit" | "full">(
    "deposit"
  );

  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const category = params.get("category");

    if (category === "lash" || category === "photography") {
      setSelectedCategory(category);
    }

    async function loadBookingData() {
      setLoading(true);

      const [
        { data: serviceData, error: serviceError },
        { data: availabilityData, error: availabilityError },
        { data: appointmentData, error: appointmentError },
      ] = await Promise.all([
        supabase
          .from("services")
          .select(
            "id,name,price,duration,category,deposit_required,deposit_amount,is_active"
          )
          .order("category", { ascending: true })
          .order("name", { ascending: true }),

        supabase
          .from("availability")
          .select("id,day,start_time,end_time"),

        supabase
          .from("appointments")
          .select("id,date,time,status,service_id")
          .in("status", ["pending", "booked", "confirmed"]),
      ]);

      if (serviceError) {
        console.error("Services error:", serviceError);
      }

      if (availabilityError) {
        console.error("Availability error:", availabilityError);
      }

      if (appointmentError) {
        console.error("Appointments error:", appointmentError);
      }

      setServices((serviceData as Service[]) ?? []);
      setAvailability((availabilityData as Availability[]) ?? []);
      setAppointments((appointmentData as Appointment[]) ?? []);

      try {
        const blockedDateResponse = await fetch("/api/blocked-dates", {
          cache: "no-store",
        });

        if (blockedDateResponse.ok) {
          const blockedDateResult = await blockedDateResponse.json();

          setBlockedDates(blockedDateResult.blockedDates ?? []);
        } else {
          console.error("Unable to load blocked dates.");
          setBlockedDates([]);
        }
      } catch (blockedDateError) {
        console.error("Blocked date load error:", blockedDateError);
        setBlockedDates([]);
      }

      setLoading(false);
    }

    loadBookingData();
  }, []);

  const filteredServices = useMemo(() => {
    return services.filter(
      (service) =>
        service.is_active &&
        service.category.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [services, selectedCategory]);

  const selectedService = useMemo(() => {
    return (
      services.find((service) => service.id === selectedServiceId) ??
      null
    );
  }, [services, selectedServiceId]);

  const availableDayNames = useMemo(() => {
    return new Set(
      availability.map((item) => item.day.toLowerCase())
    );
  }, [availability]);

  const calendarMonthLabel = useMemo(() => {
    return calendarMonth.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }, [calendarMonth]);

  const canGoPreviousMonth = useMemo(() => {
    const now = new Date();

    const currentMonthStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    return calendarMonth > currentMonthStart;
  }, [calendarMonth]);

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();

    const firstDayOfMonth = new Date(year, month, 1).getDay();

    const today = getLocalToday();

    return Array.from({ length: 42 }, (_, index) => {
      const dayNumber = index - firstDayOfMonth + 1;

      const date = new Date(
        year,
        month,
        dayNumber,
        12,
        0,
        0
      );

      const dateKey = formatDateKey(date);

      const inCurrentMonth = date.getMonth() === month;

      const dayName = dayNames[date.getDay()];

      const hasAvailability = availableDayNames.has(
        dayName.toLowerCase()
      );

      const isPast = dateKey < today;
      const isBlockedDate = blockedDates.includes(dateKey);

      return {
        dateKey,
        dayNumber: date.getDate(),
        inCurrentMonth,
        hasAvailability,
        isPast,
        isBlockedDate,
      };
    });
  }, [calendarMonth, availableDayNames, blockedDates]);

  const selectedDayName = useMemo(() => {
    if (!selectedDate) return "";

    const date = new Date(`${selectedDate}T12:00:00`);

    return dayNames[date.getDay()];
  }, [selectedDate]);

  const availabilityForSelectedDate = useMemo(() => {
    if (!selectedDayName) return [];

    return availability.filter(
      (item) =>
        item.day.toLowerCase() === selectedDayName.toLowerCase()
    );
  }, [availability, selectedDayName]);

  const appointmentsForSelectedDate = useMemo(() => {
    if (!selectedDate) return [];

    return appointments.filter(
      (appointment) => appointment.date === selectedDate
    );
  }, [appointments, selectedDate]);

  const timeSlots = useMemo(() => {
    if (
      !selectedDate ||
      !selectedService ||
      availabilityForSelectedDate.length === 0
    ) {
      return [];
    }

    const candidateSlots = availabilityForSelectedDate.flatMap(
      (window) =>
        generateSlots(
          window.start_time,
          window.end_time,
          Number(selectedService.duration)
        )
    );

    const uniqueSlots = [...new Set(candidateSlots)].sort();

    return uniqueSlots.filter((slot) => {
      const candidateStart = timeToMinutes(slot);

      const candidateEnd =
        candidateStart + Number(selectedService.duration);

      const candidateDate = new Date(
        `${selectedDate}T${normalizeTime(slot)}:00`
      );

      if (candidateDate < new Date()) {
        return false;
      }

      const overlapsExistingAppointment =
        appointmentsForSelectedDate.some((appointment) => {
          const appointmentStart = timeToMinutes(
            appointment.time
          );

          const appointmentService = services.find(
            (service) =>
              service.id === appointment.service_id
          );

          const appointmentDuration = appointmentService
            ? Number(appointmentService.duration)
            : 30;

          const appointmentEnd =
            appointmentStart + appointmentDuration;

          return (
            candidateStart < appointmentEnd &&
            candidateEnd > appointmentStart
          );
        });

      return !overlapsExistingAppointment;
    });
  }, [
    selectedDate,
    selectedService,
    availabilityForSelectedDate,
    appointmentsForSelectedDate,
    services,
  ]);

  const amountDueNow = useMemo(() => {
    if (!selectedService) return 0;

    if (payOption === "full") {
      return Number(selectedService.price);
    }

    if (selectedService.deposit_required) {
      return Number(selectedService.deposit_amount ?? 0);
    }

    return Number(selectedService.price);
  }, [selectedService, payOption]);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setMessage("");

    if (!selectedService) {
      setMessage("Please choose a service.");
      return;
    }

    if (!selectedDate) {
      setMessage("Please choose an appointment date.");
      return;
    }

    if (!selectedTime) {
      setMessage("Please choose an available appointment time.");
      return;
    }

    if (!clientName.trim()) {
      setMessage("Please enter your full name.");
      return;
    }

    if (!clientPhone.trim()) {
      setMessage("Please enter your phone number.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        "/api/create-checkout-session",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            serviceId: selectedService.id,
            selectedDate,
            selectedTime,
            clientName: clientName.trim(),
            clientEmail: clientEmail.trim(),
            clientPhone: clientPhone.trim(),
            payOption,
            tip: Number(tip || 0),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        setMessage(
          result.error ||
            "Something went wrong starting checkout."
        );

        setSubmitting(false);
        return;
      }

      if (!result.url) {
        setMessage("Checkout could not be started.");
        setSubmitting(false);
        return;
      }

      window.location.href = result.url;
    } catch (error) {
      console.error(error);

      setMessage(
        "Unable to start checkout. Please try again."
      );

      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#030202] text-white">
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-[#FFD700]/20 bg-[#030202]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-8">
          <Link href="/" className="min-w-0">
            <p className="font-serif text-xl font-black text-[#FFF1B8] md:text-2xl">
              Look Of Perfection
            </p>

            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.28em] text-[#FFD700]">
              Online Booking
            </p>
          </Link>

          <Link
            href={
              selectedCategory === "photography"
                ? "/photography"
                : "/lashes"
            }
            className="rounded-full border border-[#FFD700]/30 px-4 py-2.5 text-xs font-black uppercase tracking-[0.1em] text-[#FFF1B8] transition hover:bg-[#FFD700] hover:text-black"
          >
            Back
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[#FFD700]/15">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,215,0,0.18),_transparent_45%),radial-gradient(circle_at_20%_20%,_rgba(255,196,220,0.1),_transparent_30%)]" />

        <div className="relative mx-auto max-w-6xl px-4 py-12 text-center md:px-8 md:py-16">
          <p className="text-xs font-black uppercase tracking-[0.4em] text-[#ffc4dc]">
            Book Appointment
          </p>

          <h1 className="font-serif mt-4 text-5xl font-black md:text-7xl">
            Choose your
            <span className="block bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] bg-clip-text text-transparent">
              perfect appointment.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/65 md:text-lg">
            Select your service, choose an available date and time,
            then securely complete your payment.
          </p>
        </div>
      </section>

      {/* BOOKING */}
      <section className="mx-auto max-w-6xl px-4 py-10 md:px-8 md:py-14">
        {loading ? (
          <div className="rounded-[2rem] border border-[#FFD700]/20 bg-white/[0.05] p-12 text-center">
            <p className="text-[#FFF1B8]">
              Loading available appointments...
            </p>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
            {/* LEFT SIDE */}
            <div className="space-y-6">
              {/* STEP 1 */}
              <div className="rounded-[2rem] border border-[#FFD700]/20 bg-white/[0.05] p-6 md:p-8">
                <p className="text-xs font-black uppercase tracking-[0.3em] text-[#ffc4dc]">
                  Step 1
                </p>

                <h2 className="font-serif mt-2 text-3xl font-black text-[#FFF1B8]">
                  Choose a Service
                </h2>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  {["lash", "photography"].map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(category);
                        setSelectedServiceId("");
                        setSelectedDate("");
                        setSelectedTime("");
                        setMessage("");
                      }}
                      className={`rounded-full px-4 py-3 text-xs font-black uppercase tracking-[0.1em] transition ${
                        selectedCategory === category
                          ? "bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] text-black"
                          : "border border-[#FFD700]/25 bg-black/30 text-[#FFF1B8] hover:border-[#FFD700]/50"
                      }`}
                    >
                      {category === "lash"
                        ? "Lashes"
                        : "Photography"}
                    </button>
                  ))}
                </div>

                <div className="mt-6 space-y-3">
                  {filteredServices.length === 0 ? (
                    <div className="rounded-2xl border border-white/10 bg-black/30 p-5 text-sm text-white/55">
                      No services have been added to this category yet.
                    </div>
                  ) : (
                    filteredServices.map((service) => {
                      const active =
                        selectedServiceId === service.id;

                      return (
                        <button
                          key={service.id}
                          type="button"
                          onClick={() => {
                            setSelectedServiceId(service.id);
                            setSelectedDate("");
                            setSelectedTime("");
                            setMessage("");

                            setPayOption(
                              service.deposit_required
                                ? "deposit"
                                : "full"
                            );
                          }}
                          className={`w-full rounded-[1.5rem] border p-5 text-left transition ${
                            active
                              ? "border-[#FFD700] bg-[#FFD700]/10 shadow-[0_0_30px_rgba(255,215,0,0.08)]"
                              : "border-[#FFD700]/15 bg-black/30 hover:border-[#FFD700]/40 hover:bg-white/[0.03]"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h3 className="font-serif text-xl font-black text-[#FFF1B8]">
                                {service.name}
                              </h3>

                              <p className="mt-2 text-sm text-white/45">
                                {formatDuration(
                                  Number(service.duration)
                                )}
                              </p>
                            </div>

                            <div className="shrink-0 text-right">
                              <p className="font-black text-[#FFD700]">
                                {formatMoney(service.price)}
                              </p>

                              {service.deposit_required && (
                                <p className="mt-1 text-xs text-white/45">
                                  Deposit{" "}
                                  {formatMoney(
                                    service.deposit_amount
                                  )}
                                </p>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* STEP 2 */}
              <div className="rounded-[2rem] border border-[#FFD700]/20 bg-white/[0.05] p-6 md:p-8">
                <p className="text-xs font-black uppercase tracking-[0.3em] text-[#ffc4dc]">
                  Step 2
                </p>

                <h2 className="font-serif mt-2 text-3xl font-black text-[#FFF1B8]">
                  Pick Your Date
                </h2>

                {!selectedService ? (
                  <div className="mt-6 rounded-2xl border border-[#FFD700]/15 bg-black/30 p-7 text-center">
                    <p className="text-sm leading-6 text-white/50">
                      Choose a service above to unlock the booking
                      calendar.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* CALENDAR */}
                    <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-[#FFD700]/20 bg-black/35">
                      {/* MONTH HEADER */}
                      <div className="flex items-center justify-between border-b border-[#FFD700]/15 px-3 py-4 sm:px-5">
                        <button
                          type="button"
                          disabled={!canGoPreviousMonth}
                          onClick={() => {
                            if (!canGoPreviousMonth) return;

                            setCalendarMonth(
                              new Date(
                                calendarMonth.getFullYear(),
                                calendarMonth.getMonth() - 1,
                                1
                              )
                            );
                          }}
                          aria-label="Previous month"
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FFD700]/25 text-2xl text-[#FFF1B8] transition hover:bg-[#FFD700] hover:text-black disabled:cursor-not-allowed disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-[#FFF1B8]"
                        >
                          ‹
                        </button>

                        <div className="text-center">
                          <p className="font-serif text-xl font-black text-[#FFF1B8] sm:text-2xl">
                            {calendarMonthLabel}
                          </p>

                          <p className="mt-1 text-[9px] font-black uppercase tracking-[0.2em] text-[#FFD700]">
                            Select an available day
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setCalendarMonth(
                              new Date(
                                calendarMonth.getFullYear(),
                                calendarMonth.getMonth() + 1,
                                1
                              )
                            );
                          }}
                          aria-label="Next month"
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FFD700]/25 text-2xl text-[#FFF1B8] transition hover:bg-[#FFD700] hover:text-black"
                        >
                          ›
                        </button>
                      </div>

                      {/* DAY LABELS */}
                      <div className="grid grid-cols-7 border-b border-white/5 px-2 pt-4">
                        {shortDayNames.map((day) => (
                          <div
                            key={day}
                            className="pb-3 text-center text-[9px] font-black uppercase tracking-[0.04em] text-white/35 sm:text-[10px]"
                          >
                            {day}
                          </div>
                        ))}
                      </div>

                      {/* CALENDAR GRID */}
                      <div className="grid grid-cols-7 gap-1 p-2 sm:gap-2 sm:p-4">
                        {calendarDays.map(
                          (calendarDay, index) => {
                            const disabled =
                              !calendarDay.inCurrentMonth ||
                              calendarDay.isPast ||
                              calendarDay.isBlockedDate ||
                              !calendarDay.hasAvailability;

                            const selected =
                              calendarDay.dateKey ===
                              selectedDate;

                            return (
                              <button
                                key={`${calendarDay.dateKey}-${index}`}
                                type="button"
                                disabled={disabled}
                                onClick={() => {
                                  setSelectedDate(
                                    calendarDay.dateKey
                                  );
                                  setSelectedTime("");
                                  setMessage("");
                                }}
                                className={`relative aspect-square rounded-xl text-xs font-black transition sm:text-base ${
                                  selected
                                    ? "bg-gradient-to-br from-[#FFD700] to-[#FFF1B8] text-black shadow-[0_0_25px_rgba(255,215,0,0.2)]"
                                    : !calendarDay.inCurrentMonth
                                    ? "cursor-default text-transparent"
                                    : disabled
                                    ? "cursor-not-allowed bg-white/[0.015] text-white/15"
                                    : "border border-[#FFD700]/15 bg-white/[0.04] text-[#FFF1B8] hover:border-[#FFD700]/60 hover:bg-[#FFD700]/10"
                                }`}
                              >
                                {calendarDay.inCurrentMonth &&
                                  calendarDay.dayNumber}

                                {!disabled &&
                                  !selected && (
                                    <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#FFD700] sm:bottom-1.5" />
                                  )}
                              </button>
                            );
                          }
                        )}
                      </div>

                      {/* LEGEND */}
                      <div className="flex flex-wrap items-center justify-center gap-5 border-t border-white/5 px-4 py-4 text-[10px] uppercase tracking-[0.1em] text-white/40">
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-[#FFD700]" />
                          Available
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-white/15" />
                          Unavailable
                        </div>
                      </div>
                    </div>

                    {/* SELECTED DATE */}
                    {selectedDate && (
                      <div className="mt-4 rounded-xl border border-[#FFD700]/20 bg-[#FFD700]/5 px-4 py-4 text-center">
                        <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/40">
                          Selected Appointment Date
                        </p>

                        <p className="mt-1 font-semibold text-[#FFF1B8]">
                          {formatSelectedDate(selectedDate)}
                        </p>
                      </div>
                    )}

                    {/* TIME SLOTS */}
                    {selectedDate &&
                      availabilityForSelectedDate.length >
                        0 && (
                        <div className="mt-7">
                          <div className="mb-4">
                            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#ffc4dc]">
                              Available Times
                            </p>

                            <p className="mt-1 text-sm text-white/45">
                              Choose the time that works best.
                            </p>
                          </div>

                          {timeSlots.length === 0 ? (
                            <div className="rounded-xl border border-white/10 bg-black/30 p-5 text-center text-sm text-white/55">
                              No appointment times are left for
                              this date.
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                              {timeSlots.map((slot) => (
                                <button
                                  key={slot}
                                  type="button"
                                  onClick={() => {
                                    setSelectedTime(slot);
                                    setMessage("");
                                  }}
                                  className={`rounded-xl border px-3 py-3.5 text-sm font-black transition ${
                                    selectedTime === slot
                                      ? "border-[#FFD700] bg-[#FFD700] text-black shadow-[0_0_20px_rgba(255,215,0,0.15)]"
                                      : "border-[#FFD700]/20 bg-black/35 text-[#FFF1B8] hover:border-[#FFD700]/50 hover:bg-[#FFD700]/10"
                                  }`}
                                >
                                  {to12Hour(slot)}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                  </>
                )}
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div>
              <form
                onSubmit={handleSubmit}
                className="rounded-[2rem] border border-[#FFD700]/25 bg-white/[0.06] p-6 shadow-[0_30px_90px_rgba(0,0,0,0.5)] lg:sticky lg:top-24 md:p-8"
              >
                <p className="text-xs font-black uppercase tracking-[0.3em] text-[#ffc4dc]">
                  Step 3
                </p>

                <h2 className="font-serif mt-2 text-3xl font-black text-[#FFF1B8]">
                  Your Details
                </h2>

                <p className="mt-2 text-sm leading-6 text-white/45">
                  Enter your information and complete payment to
                  secure your appointment.
                </p>

                <div className="mt-6 space-y-4">
                  <div>
                    <label className="mb-2 block text-sm text-white/65">
                      Full Name
                    </label>

                    <input
                      type="text"
                      value={clientName}
                      onChange={(event) =>
                        setClientName(event.target.value)
                      }
                      placeholder="Full name"
                      required
                      className="w-full rounded-xl border border-[#FFD700]/20 bg-black/45 px-4 py-3.5 text-white outline-none transition focus:border-[#FFD700]/60"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-white/65">
                      Email (optional)
                    </label>

                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(event) =>
                        setClientEmail(event.target.value)
                      }
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#FFD700]/20 bg-black/45 px-4 py-3.5 text-white outline-none transition focus:border-[#FFD700]/60"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-white/65">
                      Phone
                    </label>

                    <input
                      type="tel"
                      value={clientPhone}
                      onChange={(event) =>
                        setClientPhone(event.target.value)
                      }
                      placeholder="Phone number"
                      required
                      className="w-full rounded-xl border border-[#FFD700]/20 bg-black/45 px-4 py-3.5 text-white outline-none transition focus:border-[#FFD700]/60"
                    />
                  </div>
                </div>

                {selectedService && (
                  <>
                    {/* PAYMENT OPTION */}
                    <div className="mt-7">
                      <p className="mb-3 text-sm text-white/65">
                        Payment Option
                      </p>

                      <div className="grid gap-3">
                        {selectedService.deposit_required && (
                          <button
                            type="button"
                            onClick={() =>
                              setPayOption("deposit")
                            }
                            className={`rounded-xl border p-4 text-left transition ${
                              payOption === "deposit"
                                ? "border-[#FFD700] bg-[#FFD700]/10"
                                : "border-white/10 bg-black/30 hover:border-[#FFD700]/30"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-4">
                              <div>
                                <p className="font-black text-[#FFF1B8]">
                                  Pay Deposit
                                </p>

                                <p className="mt-1 text-xs text-white/45">
                                  Remaining balance due at
                                  appointment
                                </p>
                              </div>

                              <p className="font-black text-[#FFD700]">
                                {formatMoney(
                                  selectedService.deposit_amount
                                )}
                              </p>
                            </div>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            setPayOption("full")
                          }
                          className={`rounded-xl border p-4 text-left transition ${
                            payOption === "full"
                              ? "border-[#FFD700] bg-[#FFD700]/10"
                              : "border-white/10 bg-black/30 hover:border-[#FFD700]/30"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="font-black text-[#FFF1B8]">
                                Pay Full Amount
                              </p>

                              <p className="mt-1 text-xs text-white/45">
                                Pay for the service now
                              </p>
                            </div>

                            <p className="font-black text-[#FFD700]">
                              {formatMoney(
                                selectedService.price
                              )}
                            </p>
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* TIP */}
                    <div className="mt-5">
                      <label className="mb-2 block text-sm text-white/65">
                        Tip{" "}
                        <span className="text-white/35">
                          — optional
                        </span>
                      </label>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={tip}
                        onChange={(event) =>
                          setTip(event.target.value)
                        }
                        placeholder="0"
                        className="w-full rounded-xl border border-[#FFD700]/20 bg-black/45 px-4 py-3.5 text-white outline-none transition focus:border-[#FFD700]/60"
                      />
                    </div>

                    {/* SUMMARY */}
                    <div className="mt-6 rounded-2xl border border-[#FFD700]/20 bg-black/35 p-5">
                      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#ffc4dc]">
                        Appointment Summary
                      </p>

                      <h3 className="font-serif mt-1 text-xl font-black text-[#FFF1B8]">
                        {selectedService.name}
                      </h3>

                      <div className="mt-4 space-y-3 text-sm text-white/60">
                        <div className="flex justify-between gap-4">
                          <span>Date</span>

                          <span className="text-right text-white">
                            {selectedDate
                              ? formatSelectedDate(
                                  selectedDate
                                )
                              : "Not selected"}
                          </span>
                        </div>

                        <div className="flex justify-between gap-4">
                          <span>Time</span>

                          <span className="text-white">
                            {selectedTime
                              ? to12Hour(selectedTime)
                              : "Not selected"}
                          </span>
                        </div>

                        <div className="flex justify-between gap-4">
                          <span>Duration</span>

                          <span className="text-white">
                            {formatDuration(
                              Number(
                                selectedService.duration
                              )
                            )}
                          </span>
                        </div>

                        <div className="border-t border-white/10 pt-3">
                          <div className="flex items-center justify-between gap-4">
                            <span className="font-semibold text-white">
                              Due Now
                            </span>

                            <span className="text-lg font-black text-[#FFD700]">
                              {formatMoney(
                                amountDueNow +
                                  Number(tip || 0)
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {message && (
                  <div className="mt-5 rounded-xl border border-[#ffc4dc]/25 bg-[#ffc4dc]/5 p-4 text-center text-sm text-[#ffc4dc]">
                    {message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    submitting ||
                    !selectedService ||
                    !selectedDate ||
                    !selectedTime
                  }
                  className="mt-6 w-full rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-6 py-4 text-sm font-black uppercase tracking-[0.12em] text-black shadow-[0_18px_45px_rgba(255,215,0,0.15)] transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
                >
                  {submitting
                    ? "Opening Checkout..."
                    : "Continue To Payment"}
                </button>

                <p className="mt-4 text-center text-xs leading-5 text-white/35">
                  Your appointment time will be held while you
                  complete secure checkout.
                </p>
              </form>
            </div>
          </div>
        )}
      </section>

      <footer className="border-t border-white/10 px-6 py-10 text-center">
        <p className="font-serif text-xl font-black text-[#FFF1B8]">
          Look Of Perfection
        </p>

        <p className="mt-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#FFD700]">
          Beauty • Photography • Booking
        </p>
      </footer>
    </main>
  );
}






