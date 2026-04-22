"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

// Service type pulled from your services table
type Service = {
  id: string;
  name: string;
  price: number;
  duration: number;
  category: string;
  description: string | null;
  deposit_required: boolean;
  deposit_amount: number | null;
};

// Availability type pulled from your availability table
type Availability = {
  id: string;
  day: string;
  start_time: string;
  end_time: string;
};

// Appointment type used to block out booked times
type Appointment = {
  id: string;
  date: string;
  time: string;
  status: string;
};

// Used to match selected date to the day name in your availability table
const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// Formats money values
function formatMoney(amount: number | null) {
  if (amount === null || amount === undefined) return "—";
  return `$${amount}`;
}

// Formats duration like 90 -> 1 hr 30 min
function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours > 0 && mins > 0) return `${hours} hr ${mins} min`;
  if (hours > 0) return `${hours} hr`;
  return `${mins} min`;
}

// Converts 24-hour time to 12-hour time for display
function to12Hour(time24: string) {
  const [hourString, minute] = time24.split(":");
  const hour = Number(hourString);
  const suffix = hour >= 12 ? "PM" : "AM";
  const twelveHour = hour % 12 || 12;
  return `${twelveHour}:${minute} ${suffix}`;
}

// Creates time slots based on start and end availability
function generateTimeSlots(start: string, end: string, interval = 30) {
  const slots: string[] = [];

  const [startHour, startMinute] = start.split(":").map(Number);
  const [endHour, endMinute] = end.split(":").map(Number);

  let current = startHour * 60 + startMinute;
  const finish = endHour * 60 + endMinute;

  while (current < finish) {
    const hour = Math.floor(current / 60);
    const minute = current % 60;
    const hh = String(hour).padStart(2, "0");
    const mm = String(minute).padStart(2, "0");
    slots.push(`${hh}:${mm}`);
    current += interval;
  }

  return slots;
}

export default function BookPage() {
  // Main data states
  const [services, setServices] = useState<Service[]>([]);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Booking selection states
  const [selectedCategory, setSelectedCategory] = useState("lash");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  // Client info states
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [tip, setTip] = useState("");
  const [payOption, setPayOption] = useState<"deposit" | "full">("deposit");

  // Message shown after submit or validation issues
  const [message, setMessage] = useState("");

  // Load services, availability, and appointments from Supabase
  useEffect(() => {
    async function loadData() {
      setLoading(true);

      const [
        { data: serviceData, error: serviceError },
        { data: availabilityData, error: availabilityError },
        { data: appointmentData, error: appointmentError },
      ] = await Promise.all([
        supabase
          .from("services")
          .select("*")
          .order("category", { ascending: true })
          .order("name", { ascending: true }),
        supabase.from("availability").select("*"),
        supabase
          .from("appointments")
          .select("id, date, time, status")
          .in("status", ["booked", "confirmed"]),
      ]);

      if (serviceError) {
        console.error("Service load error:", serviceError);
      }

      if (availabilityError) {
        console.error("Availability load error:", availabilityError);
      }

      if (appointmentError) {
        console.error("Appointment load error:", appointmentError);
      }

      setServices(serviceData ?? []);
      setAvailability(availabilityData ?? []);
      setAppointments(appointmentData ?? []);
      setLoading(false);
    }

    loadData();
  }, []);

  // Filters services by selected category
  const filteredServices = useMemo(() => {
    return services.filter((service) => service.category === selectedCategory);
  }, [services, selectedCategory]);

  // Finds the currently selected service object
  const selectedService = useMemo(() => {
    return services.find((service) => service.id === selectedServiceId) ?? null;
  }, [services, selectedServiceId]);

  // Gets the day name from the selected date
  const selectedDayName = useMemo(() => {
    if (!selectedDate) return "";
    const date = new Date(`${selectedDate}T12:00:00`);
    return dayNames[date.getDay()];
  }, [selectedDate]);

  // Finds matching availability for the selected day
  const availabilityForDate = useMemo(() => {
    if (!selectedDayName) return null;
    return availability.find((item) => item.day === selectedDayName) ?? null;
  }, [availability, selectedDayName]);

  // Creates the list of available time slots for that day
  const timeSlots = useMemo(() => {
    if (!availabilityForDate) return [];
    return generateTimeSlots(
      availabilityForDate.start_time,
      availabilityForDate.end_time
    );
  }, [availabilityForDate]);

  // Filters appointments down to the selected date only
  const bookedTimesForSelectedDate = useMemo(() => {
    if (!selectedDate) return [];

    return appointments
      .filter((appointment) => appointment.date === selectedDate)
      .map((appointment) => appointment.time);
  }, [appointments, selectedDate]);

  // Calculates what should be paid now based on deposit/full option
  const amountPaid = useMemo(() => {
    if (!selectedService) return 0;

    if (payOption === "full") return selectedService.price;

    if (selectedService.deposit_required) {
      return selectedService.deposit_amount ?? 0;
    }

    return 0;
  }, [selectedService, payOption]);

  // Checks whether a time slot is already in the past
  function isPastTime(slot: string) {
    if (!selectedDate) return false;

    const now = new Date();
    const selected = new Date(`${selectedDate}T${slot}:00`);

    return selected < now;
  }

  // Checks whether a time slot is already booked
  function isBookedTime(slot: string) {
    return bookedTimesForSelectedDate.includes(slot);
  }

  // Handles booking submission
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selectedService) {
      setMessage("Please choose a service.");
      return;
    }

    if (!selectedDate || !selectedTime) {
      setMessage("Please choose a date and time.");
      return;
    }

    // Prevent submitting a time that is already blocked
    if (isPastTime(selectedTime) || isBookedTime(selectedTime)) {
      setMessage("That time is no longer available. Please choose another one.");
      return;
    }

    setSubmitting(true);
    setMessage("");

    const parsedTip = Number(tip || 0);

    const { data, error } = await supabase
      .from("appointments")
      .insert([
        {
          client_name: clientName,
          client_email: clientEmail,
          client_phone: clientPhone,
          service_id: selectedService.id,
          service_name: selectedService.name,
          date: selectedDate,
          time: selectedTime,
          status: "booked",
          amount_paid: amountPaid,
          tip: parsedTip,
        },
      ])
      .select("id, date, time, status");

    if (error) {
      console.error(error);
      setMessage("Something went wrong saving the booking.");
      setSubmitting(false);
      return;
    }

    // Update local appointments so the newly booked time disables immediately
    if (data) {
      setAppointments((prev) => [...prev, ...data]);
    }

    setMessage("Booking request saved successfully.");
    setClientName("");
    setClientEmail("");
    setClientPhone("");
    setTip("");
    setSelectedTime("");
    setSubmitting(false);
  }

  return (
    <main className="min-h-screen bg-black text-white">
      {/* Top section with glow effect */}
      <section className="relative overflow-hidden border-b border-[#D4AF37]/15">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(212,175,55,0.16),_transparent_45%)]" />

        <div className="relative mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-20">
          {/* Page header */}
          <div className="mb-10 text-center">
            <p className="mb-3 text-sm uppercase tracking-[0.35em] text-[#D4AF37]">
              Book Appointment
            </p>

            <h1 className="bg-gradient-to-r from-[#B8860B] via-[#D4AF37] to-[#F5D76E] bg-clip-text text-4xl font-bold text-transparent md:text-6xl">
              Look Of Perfection
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-white/70 md:text-lg">
              Choose your service, pick your date and time, and submit your
              booking in one clean luxury flow.
            </p>
          </div>

          {loading ? (
            <div className="rounded-[2rem] border border-[#D4AF37]/20 bg-white/5 p-10 text-center text-white/70 backdrop-blur">
              Loading services...
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
              {/* LEFT COLUMN: service/category selection */}
              <div className="rounded-[2rem] border border-[#D4AF37]/20 bg-white/5 p-6 shadow-[0_0_50px_rgba(212,175,55,0.06)] backdrop-blur md:p-8">
                <div className="mb-6 flex flex-wrap gap-3">
                  {["lash", "photography", "training"].map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(category);
                        setSelectedServiceId("");
                        setSelectedTime("");
                      }}
                      className={`rounded-full px-5 py-2 text-sm font-semibold capitalize transition ${
                        selectedCategory === category
                          ? "bg-gradient-to-r from-[#B8860B] via-[#D4AF37] to-[#F5D76E] text-black"
                          : "border border-[#D4AF37]/30 text-[#D4AF37] hover:bg-[#D4AF37]/10"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="mb-6">
                  <h2 className="text-2xl font-semibold text-[#D4AF37] md:text-3xl">
                    Select a Service
                  </h2>
                  <p className="mt-2 text-white/65">
                    Pick the service your client wants before choosing time and
                    payment options.
                  </p>
                </div>

                <div className="space-y-4">
                  {filteredServices.length === 0 ? (
                    <div className="rounded-[1.5rem] border border-[#D4AF37]/15 bg-black/40 p-5 text-white/60">
                      No services found in this category yet.
                    </div>
                  ) : (
                    filteredServices.map((service) => {
                      const active = selectedServiceId === service.id;

                      return (
                        <button
                          key={service.id}
                          type="button"
                          onClick={() => {
                            setSelectedServiceId(service.id);
                            setSelectedTime("");
                          }}
                          className={`w-full rounded-[1.5rem] border p-5 text-left transition ${
                            active
                              ? "border-[#D4AF37] bg-[#D4AF37]/10 shadow-[0_0_25px_rgba(212,175,55,0.08)]"
                              : "border-[#D4AF37]/15 bg-black/40 hover:border-[#D4AF37]/40 hover:bg-white/[0.04]"
                          }`}
                        >
                          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                            <div className="pr-2">
                              <h3 className="text-xl font-semibold">
                                {service.name}
                              </h3>

                              <p className="mt-2 text-sm leading-6 text-white/65">
                                {service.description ||
                                  "No description added yet."}
                              </p>
                            </div>

                            <div className="min-w-[150px] md:text-right">
                              <p className="text-lg font-bold text-[#D4AF37]">
                                {formatMoney(service.price)}
                              </p>
                              <p className="text-sm text-white/60">
                                {formatDuration(service.duration)}
                              </p>

                              {service.deposit_required && (
                                <p className="mt-1 text-sm text-white/75">
                                  Deposit:{" "}
                                  <span className="text-[#D4AF37]">
                                    {formatMoney(service.deposit_amount)}
                                  </span>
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

              {/* RIGHT COLUMN: booking form */}
              <div className="rounded-[2rem] border border-[#D4AF37]/20 bg-white/5 p-6 shadow-[0_0_50px_rgba(212,175,55,0.06)] backdrop-blur md:p-8">
                <div className="mb-6">
                  <h2 className="text-2xl font-semibold text-[#D4AF37] md:text-3xl">
                    Booking Details
                  </h2>
                  <p className="mt-2 text-white/65">
                    Fill in the appointment info and payment choice.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Date input */}
                  <div>
                    <label className="mb-2 block text-sm text-white/70">
                      Date
                    </label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => {
                        setSelectedDate(e.target.value);
                        setSelectedTime("");
                        setMessage("");
                      }}
                      className="w-full rounded-xl border border-[#D4AF37]/25 bg-black/50 px-4 py-3 text-white outline-none"
                      min={new Date().toISOString().split("T")[0]}
                    />
                  </div>

                  {/* Time dropdown with past + booked time blocking */}
                  <div>
                    <label className="mb-2 block text-sm text-white/70">
                      Time
                    </label>

                    <select
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      disabled={!selectedDate || !selectedService || !availabilityForDate}
                      className="w-full rounded-xl border border-[#D4AF37]/25 bg-black/50 px-4 py-3 text-white outline-none disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">
                        {!selectedService
                          ? "Select a service first"
                          : !selectedDate
                          ? "Select a date first"
                          : !availabilityForDate
                          ? "No times available"
                          : "Select a time"}
                      </option>

                      {timeSlots.map((slot) => {
                        const past = isPastTime(slot);
                        const booked = isBookedTime(slot);
                        const disabled = past || booked;

                        return (
                          <option key={slot} value={slot} disabled={disabled}>
                            {to12Hour(slot)}{" "}
                            {past
                              ? "(Unavailable)"
                              : booked
                              ? "(Booked)"
                              : ""}
                          </option>
                        );
                      })}
                    </select>

                    {!selectedService && (
                      <p className="mt-2 text-sm text-white/50">
                        Select a service first to unlock available times.
                      </p>
                    )}

                    {selectedService && !selectedDate && (
                      <p className="mt-2 text-sm text-white/50">
                        Choose a date to view available time slots.
                      </p>
                    )}

                    {selectedDate && !availabilityForDate && (
                      <p className="mt-2 text-sm text-red-300">
                        No availability set for this day yet.
                      </p>
                    )}

                    {selectedService && selectedDate && availabilityForDate && (
                      <p className="mt-2 text-sm text-white/50">
                        Available times can be selected below. Past times are marked unavailable and already reserved times are marked booked.
                      </p>
                    )}
                  </div>

                  {/* Client information inputs */}
                  <div className="grid gap-4">
                    <div>
                      <label className="mb-2 block text-sm text-white/70">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        required
                        className="w-full rounded-xl border border-[#D4AF37]/25 bg-black/50 px-4 py-3 text-white outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-white/70">
                        Email
                      </label>
                      <input
                        type="email"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        required
                        className="w-full rounded-xl border border-[#D4AF37]/25 bg-black/50 px-4 py-3 text-white outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-white/70">
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        required
                        className="w-full rounded-xl border border-[#D4AF37]/25 bg-black/50 px-4 py-3 text-white outline-none"
                      />
                    </div>
                  </div>

                  {/* Payment options and summary only show once a service is selected */}
                  {selectedService && (
                    <>
                      <div>
                        <p className="mb-3 text-sm text-white/70">
                          Payment Option
                        </p>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={() => setPayOption("deposit")}
                            className={`rounded-xl border px-4 py-4 text-left transition ${
                              payOption === "deposit"
                                ? "border-[#D4AF37] bg-[#D4AF37]/10"
                                : "border-[#D4AF37]/20 hover:bg-white/[0.03]"
                            }`}
                          >
                            <p className="font-semibold">Pay Deposit</p>
                            <p className="mt-1 text-sm text-white/65">
                              {selectedService.deposit_required
                                ? formatMoney(selectedService.deposit_amount)
                                : "$0"}
                            </p>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPayOption("full")}
                            className={`rounded-xl border px-4 py-4 text-left transition ${
                              payOption === "full"
                                ? "border-[#D4AF37] bg-[#D4AF37]/10"
                                : "border-[#D4AF37]/20 hover:bg-white/[0.03]"
                            }`}
                          >
                            <p className="font-semibold">Pay Full Amount</p>
                            <p className="mt-1 text-sm text-white/65">
                              {formatMoney(selectedService.price)}
                            </p>
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm text-white/70">
                          Tip
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={tip}
                          onChange={(e) => setTip(e.target.value)}
                          placeholder="0"
                          className="w-full rounded-xl border border-[#D4AF37]/25 bg-black/50 px-4 py-3 text-white outline-none"
                        />
                      </div>

                      <div className="rounded-[1.5rem] border border-[#D4AF37]/20 bg-black/40 p-5">
                        <h3 className="mb-3 text-lg font-semibold text-[#D4AF37]">
                          Summary
                        </h3>

                        <div className="space-y-2 text-sm text-white/75 md:text-base">
                          <p>
                            <span className="text-white">Service:</span>{" "}
                            {selectedService.name}
                          </p>
                          <p>
                            <span className="text-white">Price:</span>{" "}
                            {formatMoney(selectedService.price)}
                          </p>
                          <p>
                            <span className="text-white">Duration:</span>{" "}
                            {formatDuration(selectedService.duration)}
                          </p>
                          <p>
                            <span className="text-white">Due now:</span>{" "}
                            <span className="text-[#D4AF37]">
                              {formatMoney(amountPaid)}
                            </span>
                          </p>
                          <p>
                            <span className="text-white">Tip:</span>{" "}
                            {formatMoney(Number(tip || 0))}
                          </p>
                        </div>
                      </div>
                    </>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl bg-gradient-to-r from-[#B8860B] via-[#D4AF37] to-[#F5D76E] px-6 py-3 font-semibold text-black transition hover:opacity-90 disabled:opacity-60"
                  >
                    {submitting ? "Saving Booking..." : "Submit Booking"}
                  </button>

                  {message && (
                    <p className="text-center text-sm text-white/75">
                      {message}
                    </p>
                  )}
                </form>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}