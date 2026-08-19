"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type BlockedDate = {
  id: string;
  blocked_date: string;
  reason: string | null;
  created_at: string;
};

function getToday() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }
  );
}

export default function BlockedDatesPage() {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);

  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>(
    []
  );

  const [blockedDate, setBlockedDate] = useState("");
  const [reason, setReason] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const savedPassword = sessionStorage.getItem(
      "lookofperfection-admin-password"
    );

    if (savedPassword) {
      setPassword(savedPassword);
      loadBlockedDates(savedPassword);
    }
  }, []);

  async function loadBlockedDates(adminPassword: string) {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/blocked-dates", {
        headers: {
          "x-admin-password": adminPassword,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        setAuthenticated(false);

        sessionStorage.removeItem(
          "lookofperfection-admin-password"
        );

        setMessage(
          result.error || "Unable to open Days Off."
        );

        setLoading(false);
        return;
      }

      setAuthenticated(true);

      sessionStorage.setItem(
        "lookofperfection-admin-password",
        adminPassword
      );

      setBlockedDates(result.blockedDates ?? []);
    } catch (error) {
      console.error(error);

      setMessage("Unable to load blocked dates.");
    }

    setLoading(false);
  }

  async function handleLogin(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    await loadBlockedDates(password);
  }

  async function addBlockedDate(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!blockedDate) {
      setMessage("Choose a date first.");
      return;
    }

    setSaving(true);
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
            blockedDate,
            reason,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        setMessage(
          result.error || "Unable to block this date."
        );

        setSaving(false);
        return;
      }

      setBlockedDates((current) =>
        [...current, result.blockedDate].sort((a, b) =>
          a.blocked_date.localeCompare(b.blocked_date)
        )
      );

      setBlockedDate("");
      setReason("");

      setMessage("Date blocked successfully.");
    } catch (error) {
      console.error(error);

      setMessage("Unable to block this date.");
    }

    setSaving(false);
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

      setMessage("Blocked date removed.");
    } catch (error) {
      console.error(error);

      setMessage("Unable to remove blocked date.");
    }
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#030202] px-4 text-white">
        <div className="w-full max-w-md rounded-[2rem] border border-[#FFD700]/25 bg-white/[0.05] p-7">
          <p className="text-xs font-black uppercase tracking-[0.35em] text-[#FFD700]">
            Look Of Perfection
          </p>

          <h1 className="font-serif mt-3 text-4xl font-black text-[#FFF1B8]">
            Days Off
          </h1>

          <p className="mt-3 text-sm leading-6 text-white/50">
            Block specific dates when appointments should not be
            available.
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
              className="mt-2 w-full rounded-xl border border-[#FFD700]/20 bg-black/50 px-4 py-4 text-white outline-none focus:border-[#FFD700]"
              placeholder="Enter admin password"
            />

            <button
              type="submit"
              disabled={loading}
              className="mt-5 w-full rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-6 py-4 text-sm font-black uppercase tracking-[0.12em] text-black disabled:opacity-50"
            >
              {loading ? "Opening..." : "Open Days Off"}
            </button>
          </form>

          {message && (
            <p className="mt-4 text-sm text-[#ffc4dc]">
              {message}
            </p>
          )}

          <Link
            href="/admin"
            className="mt-6 block text-center text-xs font-black uppercase tracking-[0.1em] text-white/40"
          >
            Back To Admin
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#030202] text-white">
      <header className="border-b border-[#FFD700]/20 bg-[#030202]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 md:px-8">
          <div>
            <p className="font-serif text-xl font-black text-[#FFF1B8]">
              Look Of Perfection
            </p>

            <p className="mt-1 text-[9px] font-black uppercase tracking-[0.25em] text-[#FFD700]">
              Days Off
            </p>
          </div>

          <Link
            href="/admin"
            className="rounded-full border border-[#FFD700]/25 px-4 py-2 text-xs font-black uppercase text-[#FFF1B8]"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-10 md:px-8">
        <p className="text-xs font-black uppercase tracking-[0.35em] text-[#ffc4dc]">
          Availability
        </p>

        <h1 className="font-serif mt-2 text-4xl font-black text-[#FFF1B8] md:text-5xl">
          Block A Date
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/50">
          Use this for vacations, appointments, travel, personal
          days, or any specific date she does not want customers to
          book.
        </p>

        {message && (
          <div className="mt-6 rounded-xl border border-[#FFD700]/20 bg-[#FFD700]/5 p-4 text-sm text-[#FFF1B8]">
            {message}
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <form
            onSubmit={addBlockedDate}
            className="rounded-[2rem] border border-[#FFD700]/20 bg-white/[0.05] p-6"
          >
            <h2 className="font-serif text-2xl font-black text-[#FFF1B8]">
              Add Day Off
            </h2>

            <div className="mt-6">
              <label className="text-sm font-bold text-[#FFF1B8]">
                Date
              </label>

              <input
                type="date"
                min={getToday()}
                value={blockedDate}
                onChange={(event) => {
                  setBlockedDate(event.target.value);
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
                value={reason}
                onChange={(event) =>
                  setReason(event.target.value)
                }
                placeholder="Vacation, out of town, personal day..."
                className="mt-2 w-full rounded-xl border border-[#FFD700]/20 bg-black/45 px-4 py-4 text-white outline-none focus:border-[#FFD700]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="mt-6 w-full rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-6 py-4 text-sm font-black uppercase tracking-[0.12em] text-black disabled:opacity-50"
            >
              {saving ? "Blocking..." : "Block Date"}
            </button>
          </form>

          <div>
            <h2 className="font-serif text-2xl font-black text-[#FFF1B8]">
              Upcoming Days Off
            </h2>

            <p className="mt-2 text-sm text-white/45">
              These dates will not be bookable by customers.
            </p>

            <div className="mt-5 space-y-3">
              {blockedDates.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-white/40">
                  No blocked dates yet.
                </div>
              ) : (
                blockedDates.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-[1.5rem] border border-[#FFD700]/15 bg-white/[0.045] p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-serif text-lg font-black text-[#FFF1B8]">
                        {formatDate(item.blocked_date)}
                      </p>

                      <p className="mt-1 text-sm text-white/45">
                        {item.reason || "No note added"}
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
                      className="rounded-full border border-red-400/25 px-4 py-2 text-xs font-black uppercase text-red-300"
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
    </main>
  );
}