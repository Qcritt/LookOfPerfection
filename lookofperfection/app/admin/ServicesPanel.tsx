"use client";

import { useEffect, useMemo, useState } from "react";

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

type Props = {
  password: string;
};

export default function ServicesPanel({
  password,
}: Props) {
  const [services, setServices] =
    useState<Service[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [savingId, setSavingId] =
    useState("");

  const [message, setMessage] =
    useState("");

  useEffect(() => {
    loadServices();
  }, []);

  async function loadServices() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        "/api/admin/services",
        {
          headers: {
            "x-admin-password": password,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        setMessage(
          result.error ||
            "Unable to load services."
        );

        setLoading(false);
        return;
      }

      setServices(result.services ?? []);
    } catch (error) {
      console.error(error);

      setMessage(
        "Unable to load services."
      );
    }

    setLoading(false);
  }

  function updateService(
    id: string,
    changes: Partial<Service>
  ) {
    setServices((current) =>
      current.map((service) =>
        service.id === id
          ? {
              ...service,
              ...changes,
            }
          : service
      )
    );

    setMessage("");
  }

  async function saveService(
    service: Service
  ) {
    setSavingId(service.id);
    setMessage("");

    try {
      const response = await fetch(
        "/api/admin/services",
        {
          method: "PATCH",
          headers: {
            "Content-Type":
              "application/json",
            "x-admin-password":
              password,
          },
          body: JSON.stringify(service),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        setMessage(
          result.error ||
            "Unable to save service."
        );

        setSavingId("");
        return;
      }

      setServices((current) =>
        current.map((item) =>
          item.id === service.id
            ? result.service
            : item
        )
      );

      setMessage(
        `${result.service.name} updated successfully.`
      );
    } catch (error) {
      console.error(error);

      setMessage(
        "Unable to save service."
      );
    }

    setSavingId("");
  }

  const sortedServices = useMemo(() => {
    return [...services].sort((a, b) => {
      const categoryCompare =
        a.category.localeCompare(
          b.category
        );

      if (categoryCompare !== 0) {
        return categoryCompare;
      }

      return a.name.localeCompare(b.name);
    });
  }, [services]);

  if (loading) {
    return (
      <div className="mt-7 rounded-2xl border border-[#FFD700]/15 bg-white/[0.03] p-10 text-center text-white/50">
        Loading services...
      </div>
    );
  }

  return (
    <div className="mt-7 max-w-5xl">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#FFD700]">
          Business Setup
        </p>

        <h2 className="font-serif mt-2 text-3xl font-black text-[#FFF1B8]">
          Services
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/45">
          Change pricing, appointment
          length, deposits, and whether a
          service can currently be booked.
        </p>
      </div>

      {message && (
        <div className="mt-5 rounded-xl border border-[#FFD700]/20 bg-[#FFD700]/5 p-4 text-sm text-[#FFF1B8]">
          {message}
        </div>
      )}

      <div className="mt-7 space-y-5">
        {sortedServices.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-white/40">
            No services found.
          </div>
        ) : (
          sortedServices.map((service) => (
            <div
              key={service.id}
              className={`rounded-[1.75rem] border p-5 md:p-6 ${
                service.is_active
                  ? "border-[#FFD700]/20 bg-white/[0.045]"
                  : "border-white/10 bg-white/[0.02] opacity-70"
              }`}
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-2xl font-black text-[#FFF1B8]">
                      {service.name}
                    </h3>

                    <span
                      className={`rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-[0.1em] ${
                        service.is_active
                          ? "bg-green-400/10 text-green-300"
                          : "bg-white/5 text-white/35"
                      }`}
                    >
                      {service.is_active
                        ? "Active"
                        : "Hidden"}
                    </span>
                  </div>

                  <p className="mt-1 text-xs font-black uppercase tracking-[0.15em] text-[#ffc4dc]">
                    {service.category}
                  </p>
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-full border border-[#FFD700]/15 bg-black/25 px-4 py-2">
                  <input
                    type="checkbox"
                    checked={
                      service.is_active
                    }
                    onChange={(event) =>
                      updateService(
                        service.id,
                        {
                          is_active:
                            event.target
                              .checked,
                        }
                      )
                    }
                    className="h-5 w-5 accent-[#FFD700]"
                  />

                  <span className="text-xs font-black uppercase text-[#FFF1B8]">
                    Bookable
                  </span>
                </label>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <label>
                  <span className="text-xs font-bold text-white/55">
                    Service Name
                  </span>

                  <input
                    type="text"
                    value={service.name}
                    onChange={(event) =>
                      updateService(
                        service.id,
                        {
                          name:
                            event.target
                              .value,
                        }
                      )
                    }
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none focus:border-[#FFD700]"
                  />
                </label>

                <label>
                  <span className="text-xs font-bold text-white/55">
                    Category
                  </span>

                  <select
                    value={
                      service.category
                    }
                    onChange={(event) =>
                      updateService(
                        service.id,
                        {
                          category:
                            event.target
                              .value,
                        }
                      )
                    }
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none focus:border-[#FFD700]"
                  >
                    <option value="lash">
                      Lashes
                    </option>

                    <option value="photography">
                      Photography
                    </option>

                    <option value="training">
                      Training
                    </option>
                  </select>
                </label>

                <label>
                  <span className="text-xs font-bold text-white/55">
                    Price
                  </span>

                  <div className="relative mt-2">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">
                      $
                    </span>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={
                        service.price
                      }
                      onChange={(event) =>
                        updateService(
                          service.id,
                          {
                            price:
                              Number(
                                event.target
                                  .value
                              ),
                          }
                        )
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/40 py-3 pl-8 pr-4 text-white outline-none focus:border-[#FFD700]"
                    />
                  </div>
                </label>

                <label>
                  <span className="text-xs font-bold text-white/55">
                    Duration
                  </span>

                  <div className="relative mt-2">
                    <input
                      type="number"
                      min="15"
                      step="15"
                      value={
                        service.duration
                      }
                      onChange={(event) =>
                        updateService(
                          service.id,
                          {
                            duration:
                              Number(
                                event.target
                                  .value
                              ),
                          }
                        )
                      }
                      className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 pr-20 text-white outline-none focus:border-[#FFD700]"
                    />

                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-white/35">
                      minutes
                    </span>
                  </div>
                </label>
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-black/25 p-4">
                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={
                      service.deposit_required
                    }
                    onChange={(event) =>
                      updateService(
                        service.id,
                        {
                          deposit_required:
                            event.target
                              .checked,
                          deposit_amount:
                            event.target
                              .checked
                              ? service.deposit_amount ??
                                0
                              : null,
                        }
                      )
                    }
                    className="h-5 w-5 accent-[#FFD700]"
                  />

                  <div>
                    <p className="text-sm font-black text-[#FFF1B8]">
                      Require Deposit
                    </p>

                    <p className="mt-1 text-xs text-white/35">
                      Customer can pay
                      this amount instead
                      of the full service
                      price.
                    </p>
                  </div>
                </label>

                {service.deposit_required && (
                  <label className="mt-4 block max-w-xs">
                    <span className="text-xs font-bold text-white/55">
                      Deposit Amount
                    </span>

                    <div className="relative mt-2">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">
                        $
                      </span>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={
                          service.deposit_amount ??
                          0
                        }
                        onChange={(event) =>
                          updateService(
                            service.id,
                            {
                              deposit_amount:
                                Number(
                                  event.target
                                    .value
                                ),
                            }
                          )
                        }
                        className="w-full rounded-xl border border-white/10 bg-black/40 py-3 pl-8 pr-4 text-white outline-none focus:border-[#FFD700]"
                      />
                    </div>
                  </label>
                )}
              </div>

              <div className="mt-5 flex justify-end border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() =>
                    saveService(service)
                  }
                  disabled={
                    savingId === service.id
                  }
                  className="rounded-full bg-gradient-to-r from-[#8A5A00] via-[#FFD700] to-[#FFF1B8] px-6 py-3 text-xs font-black uppercase tracking-[0.12em] text-black disabled:opacity-50"
                >
                  {savingId === service.id
                    ? "Saving..."
                    : "Save Changes"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}