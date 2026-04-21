import { useEffect, useMemo, useState } from "react";
import {
  HomeIcon,
  CalendarDaysIcon,
  UsersIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  ShieldCheckIcon,
  ChatBubbleLeftRightIcon,
  LinkIcon,
  MegaphoneIcon,
  EnvelopeIcon,
  Cog6ToothIcon,
  Bars3Icon,
  ArrowRightOnRectangleIcon,
  PlusIcon,
  ArrowDownTrayIcon,
  MagnifyingGlassIcon,
  BellIcon,
} from "@heroicons/react/24/outline";
const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://shankstix-backend.shanksmediaandsoftwarecompany.com/api";
const statuses = [
  "All",
  "upcoming",
  "Approved",
  "Pending",
  "Rejected",
  "Suspended",
  "active",
  "completed",
  "cancelled",
];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function statusLabel(status) {
  const key = String(status || "").toLowerCase();
  const map = {
    approved: "approved",
    pending: "pending",
    rejected: "rejected",
    suspended: "suspended",
    upcoming: "pending",
    active: "approved",
    completed: "approved",
    cancelled: "rejected",
  };
  return map[key] || "pending";
}

function App() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    async function fetchEvents() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API_URL}/events`);
        if (!response.ok) {
          throw new Error(`API request failed (${response.status})`);
        }
        const data = await response.json();
        const parsedEvents = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : [];
        setEvents(parsedEvents);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesStatus =
        statusFilter === "All" || event.status === statusFilter;
      const normalizedSearch = search.toLowerCase();
      const matchesSearch =
        (event.title || "").toLowerCase().includes(normalizedSearch) ||
        (event.location || "").toLowerCase().includes(normalizedSearch);
      return matchesStatus && matchesSearch;
    });
  }, [events, search, statusFilter]);

  const totals = useMemo(() => {
    const approved = events.filter((item) =>
      ["active", "completed"].includes(item.status),
    ).length;
    const pending = events.filter((item) => item.status === "upcoming").length;
    return {
      totalRevenue: events.reduce(
        (sum, item) => sum + Number(item.revenue ?? item.minPrice ?? 0),
        0,
      ),
      totalEvents: events.length,
      approved,
      pending,
    };
  }, [events]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="grid min-h-screen grid-rows-[auto_1fr]">
        <header className="border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="text-2xl font-semibold text-red-600">
              Shanks Tix.
            </div>
            <div className="flex flex-1 items-center justify-center">
              <div className="w-full max-w-xl">
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    placeholder="Search..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2 text-sm text-slate-700 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button className="relative rounded-xl bg-slate-50 p-2 text-slate-600 hover:bg-slate-100">
                <BellIcon className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-xs text-white flex items-center justify-center">
                  3
                </span>
              </button>
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-red-500 flex items-center justify-center text-sm font-semibold text-white">
                  MS
                </div>
                <div className="text-sm">
                  <p className="font-semibold text-slate-800">Malik Shanks</p>
                  <p className="text-slate-500">Admin</p>
                </div>
              </div>
            </div>
          </div>
        </header>
        <div className="grid flex-1 grid-cols-[240px_1fr]">
          <aside className="border-r border-slate-200 bg-white p-6">
            <nav className="space-y-2 text-left text-sm text-slate-700">
              <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-red-700">
                <HomeIcon className="h-5 w-5" />
                Overview
              </button>
              <button className="flex w-full items-center gap-3 rounded-2xl bg-red-50 px-4 py-3 text-left text-red-700">
                <CalendarDaysIcon className="h-5 w-5" />
                Events
              </button>
              <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-slate-100">
                <UsersIcon className="h-5 w-5" />
                Organizers
              </button>
              <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-slate-100">
                <UserGroupIcon className="h-5 w-5" />
                Attendees
              </button>
              <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-slate-100">
                <CurrencyDollarIcon className="h-5 w-5" />
                Finance
              </button>
              <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-slate-100">
                <ShieldCheckIcon className="h-5 w-5" />
                Compliance
              </button>
              <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-slate-100">
                <ChatBubbleLeftRightIcon className="h-5 w-5" />
                Support
              </button>
              <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-slate-100">
                <LinkIcon className="h-5 w-5" />
                Affiliate
              </button>
              <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-slate-100">
                <MegaphoneIcon className="h-5 w-5" />
                Marketing
              </button>
              <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-slate-100">
                <EnvelopeIcon className="h-5 w-5" />
                Newsletter
              </button>
              <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-slate-100">
                <Cog6ToothIcon className="h-5 w-5" />
                Settings
              </button>
            </nav>
            <div className="mt-8 space-y-2">
              <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-slate-100">
                <Bars3Icon className="h-5 w-5" />
                Collapse Bar
              </button>
              <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-slate-100">
                <ArrowRightOnRectangleIcon className="h-5 w-5" />
                Log out
              </button>
            </div>
          </aside>
          <main className="p-6">
            <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h1 className="text-3xl font-semibold">Manage Events</h1>
                <p className="mt-2 text-slate-600">
                  Review, approve, and manage all platform events
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button className="flex items-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-red-700">
                  <PlusIcon className="h-4 w-4" />
                  Create Event
                </button>
                <button className="flex items-center gap-2 rounded-2xl border border-red-600 bg-white px-5 py-3 text-sm font-semibold text-red-600 shadow-sm hover:bg-red-50">
                  <ArrowDownTrayIcon className="h-4 w-4" />
                  Export Data
                </button>
              </div>
            </header>
            <section className="grid gap-5 md:grid-cols-3 mb-8">
              <article className="rounded-[28px] bg-white p-6 shadow-panel">
                <p className="text-sm text-slate-500">Total Events</p>
                <p className="mt-4 text-3xl font-semibold">
                  {totals.totalEvents}
                </p>
              </article>
              <article className="rounded-[28px] bg-white p-6 shadow-panel">
                <p className="text-sm text-slate-500">Approved Events</p>
                <p className="mt-4 text-3xl font-semibold">{totals.approved}</p>
              </article>
              <article className="rounded-[28px] bg-white p-6 shadow-panel">
                <p className="text-sm text-slate-500">Pending Review</p>
                <p className="mt-4 text-3xl font-semibold">{totals.pending}</p>
              </article>
            </section>
            <section className="rounded-[28px] bg-white p-6 shadow-panel">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold">All Events</h2>
                  <p className="mt-2 text-slate-500">
                    View all events and important details
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <input
                    type="search"
                    placeholder="Search for Recent Events"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                {loading ? (
                  <div className="py-16 text-center text-slate-500">
                    Loading events...
                  </div>
                ) : error ? (
                  <div className="py-16 text-center text-red-600">{error}</div>
                ) : filteredEvents.length === 0 ? (
                  <div className="py-16 text-center text-slate-500">
                    No events found.
                  </div>
                ) : (
                  <table className="min-w-full border-separate border-spacing-y-4 text-left">
                    <thead>
                      <tr className="text-sm text-slate-500">
                        <th className="pb-3">Title</th>
                        <th className="pb-3">Location</th>
                        <th className="pb-3">Date</th>
                        <th className="pb-3">Tickets Sold</th>
                        <th className="pb-3">Revenue</th>
                        <th className="pb-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEvents.map((item) => (
                        <tr
                          key={item.id || `${item.title}-${item.date}`}
                          className="bg-slate-50 rounded-3xl"
                        >
                          <td className="py-5 pr-8 text-sm text-slate-800">
                            {item.title || "N/A"}
                          </td>
                          <td className="py-5 pr-8 text-sm text-slate-600">
                            {item.location || "N/A"}
                          </td>
                          <td className="py-5 pr-8 text-sm text-slate-600">
                            {item.date
                              ? new Date(item.date).toLocaleDateString()
                              : "N/A"}
                          </td>
                          <td className="py-5 pr-8 text-sm text-slate-600">
                            {item.ticketsSold ?? 0}
                          </td>
                          <td className="py-5 pr-8 text-sm text-slate-600">
                            {formatCurrency(item.revenue ?? item.minPrice ?? 0)}
                          </td>
                          <td className="py-5">
                            <span
                              className={`inline-flex rounded-full px-4 py-2 text-xs font-semibold ${
                                statusLabel(item.status) === "approved"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : statusLabel(item.status) === "pending"
                                    ? "bg-amber-100 text-amber-700"
                                    : statusLabel(item.status) === "rejected"
                                      ? "bg-rose-100 text-rose-700"
                                      : "bg-violet-100 text-violet-700"
                              }`}
                            >
                              {item.status || "unknown"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
