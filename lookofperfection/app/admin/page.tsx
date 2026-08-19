"use client";

import Link from "next/link";
import ServicesPanel from "./ServicesPanel";
import { useEffect, useMemo, useState } from "react";

type Appointment = {
  id: string;
  client_name: string;
  client_email: string | null;
  client_phone: string;
  service_id: string | null;
  service_name: string;
  date: string;
  time: string;
  status: string;
  payment_status: string | null;
  pay_option: string | null;
  amount_paid: number | null;
  tip: number | null;
  stripe_session_id: string | null;
};

type AvailabilityRow = {
  id?: string;
  day: string;
  start_time: string;
  end_time: string;
};

type ScheduleDay = {
  day: string;
  enabled: boolean;
  start_time: string;
  end_time: string;
};

type BlockedDate = {
  id: string;
  blocked_date: string;
  reason: string | null;
  created_at: string;
};

type AdminTab = "appointments" | "availability" | "days-off" | "services";

const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function formatMoney(amount: number | null | undefined) {
  return `$${Number(amount || 0)
    .toFixed(2)
    .replace(".00", "")}`;
}

function formatTime(time: string) {
  const [hourString, minute] = time.slice(0, 5).split(":");

  const hour = Number(hourString);
  const suffix = hour >= 12 ? "PM" : "AM";
  const twelveHour = hour % 12 || 12;

  return `${twelveHour}:${minute} ${suffix}`;
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatLongDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function getToday() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);

  const [schedule, setSchedule] = useState<ScheduleDay[]>(
    days.map((day) => ({
      day,
      enabled: false,
      start_time: "09:00",
      end_time: "17:00",
    }))
  );

  const [activeTab, setActiveTab] =
    useState<AdminTab>("appointments");

  const [loading, setLoading] = useState(false);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [savingBlockedDate, setSavingBlockedDate] = useState(false);

  const [newBlockedDate, setNewBlockedDate] = useState("");
  const [blockedReason, setBlockedReason] = useState("");

  const [message, setMessage] = useState("");

  useEffect(() => {
    const savedPassword = sessionStorage.getItem(
      "lookofperfection-admin-password"
    );

    if (savedPassword) {
      setPassword(savedPassword);
      loadDashboard(savedPassword);
    }
  }, []);

  async function loadDashboard(adminPassword: string) {
    setLoading(true);
    setMessage("");

    try {
      const [dashboardResponse, blockedDatesResponse] =
        await Promise.all([
          fetch("/api/admin/bookings", {
            headers: {
              "x-admin-password": adminPassword,
            },
          }),

          fetch("/api/admin/blocked-dates", {
            headers: {
              "x-admin-password": adminPassword,
            },
          }),
        ]);

      const dashboardResult = await dashboardResponse.json();
      const blockedDatesResult = await blockedDatesResponse.json();

      if (!dashboardResponse.ok) {
        setAuthenticated(false);

        sessionStorage.removeItem(
          "lookofperfection-admin-password"
        );

        setMessage(
          dashboardResult.error || "Unable to open dashboard."
        );

        setLoading(false);
        return;
      }

      if (!blockedDatesResponse.ok) {
        setAuthenticated(false);

        sessionStorage.removeItem(
          "lookofperfection-admin-password"
        );

        setMessage(
          blockedDatesResult.error ||
            "Unable to load business availability."
        );

        setLoading(false);
        return;
      }

      setAuthenticated(true);

      sessionStorage.setItem(
        "lookofperfection-admin-password",
        adminPassword
      );

      setAppointments(dashboardResult.appointments ?? []);
      setBlockedDates(blockedDatesResult.blockedDates ?? []);

      const availability: AvailabilityRow[] =
        dashboardResult.availability ?? [];

      setSchedule(
        days.map((day) => {
          const existing = availability.find(
            (item) => item.day === day
          );

          return {
            day,
            enabled: Boolean(existing),
            start_time:
              existing?.start_time?.slice(0, 5) || "09:00",
            end_time:
              existing?.end_time?.slice(0, 5) || "17:00",
          };
        })
      );
    } catch (error) {
      console.error(error);

      setMessage(
        "Unable to connect to the admin dashboard."
      );
    }

    setLoading(false);
  }

  async function handleLogin(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    await loadDashboard(password);
  }

  function logout() {
    sessionStorage.removeItem(
      "lookofperfection-admin-password"
    );

    setAuthenticated(false);
    setPassword("");
    setAppointments([]);
    setBlockedDates([]);
    setMessage("");
  }

  function switchTab(tab: AdminTab) {
    setActiveTab(tab);
    setMessage("");
  }

  async function updateAppointment(
    appointmentId: string,
    status: string
  ) {
    setMessage("");

    try {
      const response = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": password,
        },
        body: JSON.stringify({
          appointmentId,
          status,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(
          result.error || "Unable to update appointment."
        );

        return;
      }

      setAppointments((current) =>
        current.map((appointment) =>
          appointment.id === appointmentId
            ? {
                ...appointment,
                status,
              }
            : appointment
        )
      );

      if (status === "completed") {
        setMessage("Appointment marked complete.");
      } else if (status === "cancelled") {
        setMessage("Appointment cancelled.");
      } else {
        setMessage("Appointment updated.");
      }
    } catch (error) {
      console.error(error);

      setMessage("Unable to update appointment.");
    }
  }

  async function saveAvailability() {
    setSavingSchedule(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/bookings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": password,
        },
        body: JSON.stringify({
          availability: schedule,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(
          result.error || "Unable to save availability."
        );

        setSavingSchedule(false);
        return;
      }

      setMessage(
        "Availability saved. Customer booking times are updated."
      );
    } catch (error) {
      console.error(error);

      setMessage("Unable to save availability.");
    }

    setSavingSchedule(false);
  }

  async function addBlockedDate(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!newBlockedDate) {
      setMessage("Choose a date first.");
      return;
    }

    setSavingBlockedDate(true);
    setMessage("");

    try {
      const response = await fetch(
        "/api/admin/blocked-dates",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-admin-password": password,
          },
          body: JSON.stringify({
            blockedDate: newBlockedDate,
            reason: blockedReason,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        setMessage(
          result.error || "Unable to block this date."
        );

        setSavingBlockedDate(false);
        return;
      }

      setBlockedDates((current) =>
        [...current, result.blockedDate].sort((a, b) =>
          a.blocked_date.localeCompare(b.blocked_date)
        )
      );

      setNewBlockedDate("");
      setBlockedReason("");

      setMessage(
        "Day off added. Customers can no longer book this date."
      );
    } catch (error) {
      console.error(error);

      setMessage("Unable to block this date.");
    }

    setSavingBlockedDate(false);
  }

  async function removeBlockedDate(id: string) {
    setMessage("");

    try {
      const response = await fetch(
        "/api/admin/blocked-dates",
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            "x-admin-password": password,
          },
          body: JSON.stringify({
            id,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        setMessage(
          result.error || "Unable to remove blocked date."
        );

        return;
      }

      setBlockedDates((current) =>
        current.filter((item) => item.id !== id)
      );

      setMessage(
        "Day off removed. That date can be booked again."
      );
    } catch (error) {
      console.error(error);

      setMessage("Unable to remove blocked date.");
    }
  }

  const today = getToday();

  const upcomingAppointments = useMemo(() => {
    return appointments.filter(
      (appointment) =>
        appointment.date >= today &&
        !["cancelled", "completed"].includes(
          appointment.status
        )
    );
  }, [appointments, today]);

  const historyAppointments = useMemo(() => {
    return appointments.filter(
      (appointment) =>
        appointment.date < today ||
        ["cancelled", "completed"].includes(
          appointment.status
        )
    );
  }, [appointments, today]);

  const todaysAppointments = useMemo(() => {
    return upcomingAppointments.filter(
      (appointment) => appointment.date === today
    ).length;
  }, [upcomingAppointments, today]);

  const awaitingPayment = useMemo(() => {
    return upcomingAppointments.filter(
      (appointment) =>
        appointment.status === "pending"
    ).length;
  }, [upcomingAppointments]);

  const upcomingBlockedDates = useMemo(() => {
    return blockedDates.filter(
      (item) => item.blocked_date >= today
    );
  }, [blockedDates, today]);

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#030202] px-4 text-white">
        <div className="w-full max-w-md rounded-[2rem] border border-[#FFD700]/25 bg-white/[0.05] p-7 shadow-[0_30px_100px_rgba(0,0,0,0.5)]">
          <p className="text-xs font-black uppercase tracking-[0.35em] text-[#FFD700]">
            Look Of Perfection
          </p>

          <h1 className="font-serif mt-3 text-4xl font-black text-[#FFF1B8]">
            Business Admin
          </h1>

          <p className="mt-3 text-sm leading-6 text-white/50">
            Manage appointments, availability, days off, and
            business operations.
          </p>

          <form onSubmit={handleLogin} className="mt-7">
            <label className="text-sm font-bold text-[#FFF1B8]">
              Admin Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
              autoFocus
              placeholder="Enter admin password"
              className="mt-2 w-full rounded-xl border border-[#FFD700]/20 bg-black/50 px-4 py-4 text-white outline-none focus:border-[#FFD700]"
            />

            <button
              type="submit"
              disabled={loading}
              className="mt-5 w-full rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-6 py-4 text-sm font-black uppercase tracking-[0.12em] text-black disabled:opacity-50"
            >
              {loading ? "Opening..." : "Open Dashboard"}
            </button>
          </form>

          {message && (
            <p className="mt-4 rounded-xl border border-[#ffc4dc]/20 bg-[#ffc4dc]/5 p-4 text-sm text-[#ffc4dc]">
              {message}
            </p>
          )}

          <Link
            href="/"
            className="mt-6 block text-center text-xs font-black uppercase tracking-[0.1em] text-white/40 hover:text-[#FFF1B8]"
          >
            Back To Website
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#030202] text-white">
      <header className="sticky top-0 z-50 border-b border-[#FFD700]/20 bg-[#030202]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-8">
          <div>
            <p className="font-serif text-xl font-black text-[#FFF1B8]">
              Look Of Perfection
            </p>

            <p className="mt-1 text-[9px] font-black uppercase tracking-[0.25em] text-[#FFD700]">
              Business Admin
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href="/admin/photos"
              className="rounded-full border border-[#FFD700]/25 px-4 py-2 text-xs font-black uppercase text-[#FFF1B8]"
            >
              Photos
            </Link>

            <button
              type="button"
              onClick={logout}
              className="rounded-full border border-white/10 px-4 py-2 text-xs font-black uppercase text-white/50"
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        <p className="text-xs font-black uppercase tracking-[0.35em] text-[#ffc4dc]">
          Dashboard
        </p>

        <h1 className="font-serif mt-2 text-4xl font-black text-[#FFF1B8] md:text-5xl">
          Manage The Business
        </h1>

        {/* DASHBOARD STATS */}
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#FFD700]/20 bg-white/[0.05] p-5">
            <p className="text-xs uppercase tracking-[0.15em] text-white/40">
              Upcoming
            </p>

            <p className="mt-2 text-4xl font-black text-[#FFD700]">
              {upcomingAppointments.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#FFD700]/20 bg-white/[0.05] p-5">
            <p className="text-xs uppercase tracking-[0.15em] text-white/40">
              Today
            </p>

            <p className="mt-2 text-4xl font-black text-[#FFD700]">
              {todaysAppointments}
            </p>
          </div>

          <div className="rounded-2xl border border-[#FFD700]/20 bg-white/[0.05] p-5">
            <p className="text-xs uppercase tracking-[0.15em] text-white/40">
              Awaiting Payment
            </p>

            <p className="mt-2 text-4xl font-black text-[#ffc4dc]">
              {awaitingPayment}
            </p>
          </div>

          <div className="rounded-2xl border border-[#FFD700]/20 bg-white/[0.05] p-5">
            <p className="text-xs uppercase tracking-[0.15em] text-white/40">
              Days Off
            </p>

            <p className="mt-2 text-4xl font-black text-[#FFF1B8]">
              {upcomingBlockedDates.length}
            </p>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="mt-8 flex gap-3 overflow-x-auto border-b border-white/10 pb-4">
          <button
            type="button"
            onClick={() => switchTab("appointments")}
            className={`shrink-0 rounded-full px-5 py-3 text-xs font-black uppercase tracking-[0.1em] ${
              activeTab === "appointments"
                ? "bg-[#FFD700] text-black"
                : "border border-white/10 text-white/50"
            }`}
          >
            Appointments
          </button>

          <button
            type="button"
            onClick={() => switchTab("availability")}
            className={`shrink-0 rounded-full px-5 py-3 text-xs font-black uppercase tracking-[0.1em] ${
              activeTab === "availability"
                ? "bg-[#FFD700] text-black"
                : "border border-white/10 text-white/50"
            }`}
          >
            Availability
          </button>

          <button
            type="button"
            onClick={() => switchTab("days-off")}
            className={`shrink-0 rounded-full px-5 py-3 text-xs font-black uppercase tracking-[0.1em] ${
              activeTab === "days-off"
                ? "bg-[#FFD700] text-black"
                : "border border-white/10 text-white/50"
            }`}
          >
            Days Off
          </button>
          <button
            type="button"
            onClick={() => switchTab("services")}
            className={`shrink-0 rounded-full px-5 py-3 text-xs font-black uppercase tracking-[0.1em] ${
              activeTab === "services"
                ? "bg-[#FFD700] text-black"
                : "border border-white/10 text-white/50"
            }`}
          >
            Services
          </button>
        </div>

        {message && (
          <div className="mt-5 rounded-xl border border-[#FFD700]/20 bg-[#FFD700]/5 p-4 text-sm text-[#FFF1B8]">
            {message}
          </div>
        )}

        {/* APPOINTMENTS */}
        {activeTab === "appointments" && (
          <div className="mt-7">
            <h2 className="font-serif text-3xl font-black text-[#FFF1B8]">
              Upcoming Appointments
            </h2>

            <p className="mt-2 text-sm text-white/45">
              View customers, appointment details, and payment
              status.
            </p>

            <div className="mt-5 space-y-4">
              {upcomingAppointments.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-white/40">
                  No upcoming appointments.
                </div>
              ) : (
                upcomingAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="rounded-[1.5rem] border border-[#FFD700]/15 bg-white/[0.045] p-5 md:p-6"
                  >
                    <div className="flex flex-col gap-5 md:flex-row md:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif text-2xl font-black text-[#FFF1B8]">
                            {appointment.client_name}
                          </h3>

                          <span
                            className={`rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-[0.1em] ${
                              appointment.status === "confirmed"
                                ? "bg-green-400/10 text-green-300"
                                : appointment.status === "pending"
                                ? "bg-[#ffc4dc]/10 text-[#ffc4dc]"
                                : "bg-[#FFD700]/10 text-[#FFD700]"
                            }`}
                          >
                            {appointment.status}
                          </span>
                        </div>

                        <p className="mt-2 font-semibold text-[#FFD700]">
                          {appointment.service_name}
                        </p>

                        <div className="mt-4 space-y-1 text-sm text-white/55">
                          <p>
                            {formatDate(appointment.date)} •{" "}
                            {formatTime(appointment.time)}
                          </p>

                          <p>
                            Phone:{" "}
                            <a
                              href={`tel:${appointment.client_phone}`}
                              className="text-[#FFF1B8]"
                            >
                              {appointment.client_phone}
                            </a>
                          </p>

                          {appointment.client_email && (
                            <p>
                              Email: {appointment.client_email}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="min-w-[190px] rounded-2xl border border-white/10 bg-black/30 p-4">
                        <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/40">
                          Payment
                        </p>

                        <p className="mt-2 text-xl font-black text-[#FFD700]">
                          {formatMoney(appointment.amount_paid)}
                        </p>

                        <p className="mt-1 text-xs capitalize text-white/45">
                          {appointment.pay_option || "—"} •{" "}
                          {appointment.payment_status || "unpaid"}
                        </p>

                        {Number(appointment.tip || 0) > 0 && (
                          <p className="mt-1 text-xs text-white/45">
                            Tip: {formatMoney(appointment.tip)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                      <button
                        type="button"
                        onClick={() =>
                          updateAppointment(
                            appointment.id,
                            "completed"
                          )
                        }
                        className="rounded-full bg-[#FFD700] px-4 py-2 text-xs font-black uppercase text-black"
                      >
                        Mark Complete
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (
                            window.confirm(
                              "Cancel this appointment?"
                            )
                          ) {
                            updateAppointment(
                              appointment.id,
                              "cancelled"
                            );
                          }
                        }}
                        className="rounded-full border border-red-400/25 px-4 py-2 text-xs font-black uppercase text-red-300"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {historyAppointments.length > 0 && (
              <div className="mt-12">
                <h2 className="font-serif text-2xl font-black text-white/60">
                  History
                </h2>

                <div className="mt-4 space-y-3">
                  {historyAppointments
                    .slice()
                    .reverse()
                    .slice(0, 20)
                    .map((appointment) => (
                      <div
                        key={appointment.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-4 sm:flex-row"
                      >
                        <div>
                          <p className="font-semibold text-white/65">
                            {appointment.client_name}
                          </p>

                          <p className="mt-1 text-xs text-white/35">
                            {appointment.service_name} •{" "}
                            {formatDate(appointment.date)} •{" "}
                            {formatTime(appointment.time)}
                          </p>
                        </div>

                        <p className="text-xs font-black uppercase text-white/30">
                          {appointment.status}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* WEEKLY AVAILABILITY */}
        {activeTab === "availability" && (
          <div className="mt-7 max-w-4xl">
            <h2 className="font-serif text-3xl font-black text-[#FFF1B8]">
              Weekly Availability
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/45">
              Set the normal days and hours customers can book.
              Individual days off can be blocked separately.
            </p>

            <div className="mt-6 grid gap-3 md:grid-cols-2">
              {schedule.map((item, index) => (
                <div
                  key={item.day}
                  className={`rounded-[1.5rem] border p-5 ${
                    item.enabled
                      ? "border-[#FFD700]/30 bg-[#FFD700]/5"
                      : "border-white/10 bg-white/[0.025]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-serif text-xl font-black text-[#FFF1B8]">
                        {item.day}
                      </p>

                      <p className="mt-1 text-xs text-white/40">
                        {item.enabled
                          ? "Accepting appointments"
                          : "Not available"}
                      </p>
                    </div>

                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={item.enabled}
                        onChange={(event) => {
                          setSchedule((current) =>
                            current.map((row, rowIndex) =>
                              rowIndex === index
                                ? {
                                    ...row,
                                    enabled:
                                      event.target.checked,
                                  }
                                : row
                            )
                          );
                        }}
                        className="h-5 w-5 accent-[#FFD700]"
                      />

                      <span className="text-xs font-black uppercase text-[#FFD700]">
                        Open
                      </span>
                    </label>
                  </div>

                  {item.enabled && (
                    <div className="mt-5 grid grid-cols-2 gap-4">
                      <label>
                        <span className="text-xs text-white/45">
                          Start Time
                        </span>

                        <input
                          type="time"
                          value={item.start_time}
                          onChange={(event) => {
                            setSchedule((current) =>
                              current.map((row, rowIndex) =>
                                rowIndex === index
                                  ? {
                                      ...row,
                                      start_time:
                                        event.target.value,
                                    }
                                  : row
                              )
                            );
                          }}
                          className="mt-2 w-full rounded-xl border border-[#FFD700]/15 bg-black/40 px-3 py-3 text-white"
                        />
                      </label>

                      <label>
                        <span className="text-xs text-white/45">
                          End Time
                        </span>

                        <input
                          type="time"
                          value={item.end_time}
                          onChange={(event) => {
                            setSchedule((current) =>
                              current.map((row, rowIndex) =>
                                rowIndex === index
                                  ? {
                                      ...row,
                                      end_time:
                                        event.target.value,
                                    }
                                  : row
                              )
                            );
                          }}
                          className="mt-2 w-full rounded-xl border border-[#FFD700]/15 bg-black/40 px-3 py-3 text-white"
                        />
                      </label>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={saveAvailability}
              disabled={savingSchedule}
              className="mt-6 rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-8 py-4 text-sm font-black uppercase tracking-[0.12em] text-black disabled:opacity-50"
            >
              {savingSchedule
                ? "Saving..."
                : "Save Availability"}
            </button>
          </div>
        )}

        {/* DAYS OFF */}
        {activeTab === "days-off" && (
          <div className="mt-7">
            <h2 className="font-serif text-3xl font-black text-[#FFF1B8]">
              Days Off
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/45">
              Block a specific date without changing the normal
              weekly schedule.
            </p>

            <div className="mt-7 grid gap-7 lg:grid-cols-[0.8fr_1.2fr]">
              <form
                onSubmit={addBlockedDate}
                className="rounded-[2rem] border border-[#FFD700]/20 bg-white/[0.05] p-6"
              >
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#ffc4dc]">
                  New Day Off
                </p>

                <h3 className="font-serif mt-2 text-2xl font-black text-[#FFF1B8]">
                  Block A Date
                </h3>

                <div className="mt-6">
                  <label className="text-sm font-bold text-[#FFF1B8]">
                    Date
                  </label>

                  <input
                    type="date"
                    min={today}
                    value={newBlockedDate}
                    onChange={(event) => {
                      setNewBlockedDate(event.target.value);
                      setMessage("");
                    }}
                    required
                    className="mt-2 w-full rounded-xl border border-[#FFD700]/20 bg-black/45 px-4 py-4 text-white outline-none focus:border-[#FFD700]"
                  />
                </div>

                <div className="mt-5">
                  <label className="text-sm font-bold text-[#FFF1B8]">
                    Note{" "}
                    <span className="font-normal text-white/35">
                      — optional
                    </span>
                  </label>

                  <input
                    type="text"
                    value={blockedReason}
                    onChange={(event) =>
                      setBlockedReason(event.target.value)
                    }
                    placeholder="Vacation, travel, personal day..."
                    className="mt-2 w-full rounded-xl border border-[#FFD700]/20 bg-black/45 px-4 py-4 text-white outline-none focus:border-[#FFD700]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingBlockedDate}
                  className="mt-6 w-full rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-6 py-4 text-sm font-black uppercase tracking-[0.12em] text-black disabled:opacity-50"
                >
                  {savingBlockedDate
                    ? "Blocking..."
                    : "Block Date"}
                </button>
              </form>

              <div>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#FFD700]">
                      Schedule
                    </p>

                    <h3 className="font-serif mt-2 text-2xl font-black text-[#FFF1B8]">
                      Upcoming Days Off
                    </h3>
                  </div>

                  <span className="rounded-full border border-[#FFD700]/20 bg-[#FFD700]/5 px-3 py-1 text-xs font-black text-[#FFD700]">
                    {upcomingBlockedDates.length}
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  {upcomingBlockedDates.length === 0 ? (
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
                      <p className="font-semibold text-white/55">
                        No upcoming days off.
                      </p>

                      <p className="mt-2 text-sm text-white/30">
                        All normally scheduled dates remain available.
                      </p>
                    </div>
                  ) : (
                    upcomingBlockedDates.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-4 rounded-[1.5rem] border border-[#FFD700]/15 bg-white/[0.045] p-5 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="font-serif text-lg font-black text-[#FFF1B8]">
                            {formatLongDate(item.blocked_date)}
                          </p>

                          <p className="mt-1 text-sm text-white/45">
                            {item.reason || "No note added"}
                          </p>

                          <p className="mt-2 text-[10px] font-black uppercase tracking-[0.12em] text-red-300/70">
                            Not Bookable
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            if (
                              window.confirm(
                                "Make this date available again?"
                              )
                            ) {
                              removeBlockedDate(item.id);
                            }
                          }}
                          className="rounded-full border border-red-400/25 px-4 py-2.5 text-xs font-black uppercase text-red-300 transition hover:bg-red-400/10"
                        >
                          Remove
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
        {/* SERVICES */}
        {activeTab === "services" && (
          <ServicesPanel password={password} />
        )}
      </div>
    </main>
  );
}

