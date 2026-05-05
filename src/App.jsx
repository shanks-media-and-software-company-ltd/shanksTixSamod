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
  ChevronDownIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import CreateEvent from "./components/CreateEvent";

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

const NAV_ITEMS = [
  { icon: HomeIcon, label: "Overview" },
  { icon: CalendarDaysIcon, label: "Events" },
  { icon: UsersIcon, label: "Organizers" },
  { icon: UserGroupIcon, label: "Attendees" },
  { icon: CurrencyDollarIcon, label: "Finance" },
  { icon: ShieldCheckIcon, label: "Compliance" },
  { icon: ChatBubbleLeftRightIcon, label: "Support" },
  { icon: LinkIcon, label: "Affiliate" },
  { icon: MegaphoneIcon, label: "Marketing" },
  { icon: EnvelopeIcon, label: "Newsletter" },
  { icon: Cog6ToothIcon, label: "Settings" },
];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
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
  const [activeNav, setActiveNav] = useState("Events");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [token] = useState(
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjgxZWQxZTc3LWIxYjYtNGQ3Zi05NmVjLTZiNmIzM2Y5ODAxOSIsInJvbGUiOiJPUkdBTklaRVIiLCJzZXNzaW9uSWQiOiJjbW9zcW1sMHUwMDAzcnoyYThzdDN6NHd1IiwiaWF0IjoxNzc3OTkyMTYyLCJleHAiOjE3NzgwNzg1NjJ9.X6cLbJASgeMcLJir7yoR84dmrpkdvuv84p4B2UyQJS0",
  );

  useEffect(() => {
    async function fetchEvents() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API_URL}/events`);
        if (!response.ok)
          throw new Error(`API request failed (${response.status})`);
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
    const approved = events.filter((e) =>
      ["active", "completed"].includes(e.status),
    ).length;
    const pending = events.filter((e) => e.status === "upcoming").length;
    return { totalEvents: events.length, approved, pending };
  }, [events]);

  const handleNavClick = (label) => {
    setActiveNav(label);
    setShowCreateEvent(false);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-slate-900 flex flex-col">
      {/* ── TOP NAV ── */}
      <header className="border-b border-gray-200 bg-white px-4 md:px-6 py-3 flex items-center justify-between sticky top-0 z-40 h-16">
        {/* Left: hamburger (mobile) + logo */}
        <div className="flex items-center gap-3">
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Bars3Icon className="h-5 w-5 text-gray-600" />
          </button>
          <div className="text-xl font-bold text-red-600">Shanks Tix.</div>
        </div>

        {/* Center: search — hidden on small mobile, visible from sm */}
        <div className="hidden sm:flex flex-1 max-w-xl mx-4">
          <div className="relative w-full">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            <input
              type="search"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border border-gray-200 bg-gray-50 pl-10 pr-4 py-2 text-sm text-gray-700 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 transition-all"
            />
          </div>
        </div>

        {/* Right: bell + user */}
        <div className="flex items-center gap-2 md:gap-4">
          <button className="relative p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors">
            <BellIcon className="h-5 w-5 text-gray-600" />
            <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-red-500 text-[10px] text-white flex items-center justify-center font-bold">
              3
            </span>
          </button>
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="h-8 w-8 md:h-9 md:w-9 rounded-full bg-gray-200 flex items-center justify-center text-xs md:text-sm font-bold text-gray-700 shrink-0">
              SM
            </div>
            <div className="text-sm leading-tight hidden md:block">
              <p className="font-semibold text-gray-800">Sharon Madueke</p>
              <p className="text-gray-400 text-xs">Organizer</p>
            </div>
            <ChevronDownIcon className="h-4 w-4 text-gray-400 hidden md:block" />
          </div>
        </div>
      </header>

      {/* ── MOBILE SEARCH (below header on small screens) ── */}
      <div className="sm:hidden px-4 py-2 bg-white border-b border-gray-100">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          <input
            type="search"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full border border-gray-200 bg-gray-50 pl-10 pr-4 py-2 text-sm text-gray-700 outline-none focus:border-red-400 transition-all"
          />
        </div>
      </div>

      {/* ── MOBILE SIDEBAR OVERLAY ── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          {/* Drawer */}
          <div className="absolute left-0 top-0 h-full w-64 bg-white shadow-xl flex flex-col py-6">
            <div className="flex items-center justify-between px-4 mb-6">
              <span className="text-xl font-bold text-red-600">
                Shanks Tix.
              </span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <XMarkIcon className="h-5 w-5 text-gray-600" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 px-3 overflow-y-auto">
              {NAV_ITEMS.map(({ icon: Icon, label }) => (
                <button
                  key={label}
                  onClick={() => handleNavClick(label)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    activeNav === label
                      ? "bg-red-50 text-red-600"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
            <div className="px-3 space-y-1 mt-4">
              <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-500 hover:bg-gray-100 transition-colors">
                <ArrowRightOnRectangleIcon className="h-5 w-5 shrink-0" />
                <span>Log out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── BODY ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── DESKTOP SIDEBAR ── */}
        <aside
          className={`${
            collapsed ? "w-16" : "w-56"
          } hidden md:flex shrink-0 bg-white border-r border-gray-200 flex-col justify-between py-6 transition-all duration-300 sticky top-16 h-[calc(100vh-64px)] overflow-y-auto`}
        >
          <nav className="space-y-1 px-3">
            {NAV_ITEMS.map(({ icon: Icon, label }) => (
              <button
                key={label}
                onClick={() => handleNavClick(label)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  activeNav === label
                    ? "bg-red-50 text-red-600"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span>{label}</span>}
              </button>
            ))}
          </nav>
          <div className="px-3 space-y-1">
            <button
              onClick={() => setCollapsed((c) => !c)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-500 hover:bg-gray-100 transition-colors"
            >
              <Bars3Icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>Collapse Bar</span>}
            </button>
            <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-500 hover:bg-gray-100 transition-colors">
              <ArrowRightOnRectangleIcon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>Log out</span>}
            </button>
          </div>
        </aside>

        {/* ── MAIN CONTENT ── */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {showCreateEvent ? (
            <div>
              <button
                onClick={() => setShowCreateEvent(false)}
                className="mb-4 text-sm text-gray-500 hover:text-red-500 transition-colors flex items-center gap-1"
              >
                ← Back to Events
              </button>
              <CreateEvent
                token={token}
                onSuccess={() => setShowCreateEvent(false)}
              />
            </div>
          ) : (
            <>
              {/* Page header */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6 md:mb-8">
                <div>
                  <h1 className="text-xl md:text-2xl font-bold text-gray-900">
                    Manage Events
                  </h1>
                  <p className="text-sm text-gray-500 mt-1">
                    Review, approve, and manage all platform events
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowCreateEvent(true)}
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 md:px-5 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm"
                  >
                    <PlusIcon className="h-4 w-4" />
                    <span className="hidden xs:inline">Create Event</span>
                    <span className="xs:hidden">Create</span>
                  </button>
                  <button className="flex items-center gap-2 border border-red-600 text-red-600 hover:bg-red-50 px-4 md:px-5 py-2.5 rounded-xl text-sm font-medium transition-colors">
                    <ArrowDownTrayIcon className="h-4 w-4" />
                    <span className="hidden sm:inline">Export Data</span>
                  </button>
                </div>
              </div>

              {/* Stat cards */}
              <div className="grid grid-cols-1 xs:grid-cols-3 gap-4 mb-6 md:mb-8">
                {[
                  { label: "Total Events", value: totals.totalEvents },
                  { label: "Approved Events", value: totals.approved },
                  { label: "Pending Review", value: totals.pending },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100"
                  >
                    <p className="text-xs md:text-sm text-gray-500">
                      {stat.label}
                    </p>
                    <p className="text-2xl md:text-3xl font-bold text-gray-900 mt-2 md:mt-3">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Events table */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-base md:text-lg font-bold text-gray-900">
                      All Events
                    </h2>
                    <p className="text-xs md:text-sm text-gray-500 mt-0.5">
                      View all events and important details
                    </p>
                  </div>
                  <div className="flex flex-col xs:flex-row gap-3">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none focus:border-red-400 bg-gray-50 w-full xs:w-auto"
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <input
                      type="search"
                      placeholder="Search events..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-700 outline-none focus:border-red-400 bg-gray-50 w-full xs:w-auto"
                    />
                  </div>
                </div>

                {/* Mobile cards view */}
                <div className="block md:hidden space-y-3">
                  {loading ? (
                    <div className="py-10 text-center text-gray-400 text-sm">
                      Loading events...
                    </div>
                  ) : error ? (
                    <div className="py-10 text-center text-red-500 text-sm">
                      {error}
                    </div>
                  ) : filteredEvents.length === 0 ? (
                    <div className="py-10 text-center text-gray-400 text-sm">
                      No events found.
                    </div>
                  ) : (
                    filteredEvents.map((item) => (
                      <div
                        key={item.id || item.title}
                        className="border border-gray-100 rounded-xl p-4 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-gray-800 text-sm leading-snug flex-1">
                            {item.title || "N/A"}
                          </p>
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold shrink-0 ${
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
                        </div>
                        <p className="text-xs text-gray-500">
                          {item.location || "No location"}
                        </p>
                        <div className="flex items-center justify-between text-xs text-gray-400">
                          <span>
                            {item.date
                              ? new Date(item.date).toLocaleDateString(
                                  "en-GB",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )
                              : "N/A"}
                          </span>
                          <span>
                            {item.ticketsSold ?? 0} tickets ·{" "}
                            {formatCurrency(item.revenue ?? item.minPrice ?? 0)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Desktop table view */}
                <div className="hidden md:block overflow-x-auto">
                  {loading ? (
                    <div className="py-16 text-center text-gray-400 text-sm">
                      Loading events...
                    </div>
                  ) : error ? (
                    <div className="py-16 text-center text-red-500 text-sm">
                      {error}
                    </div>
                  ) : filteredEvents.length === 0 ? (
                    <div className="py-16 text-center text-gray-400 text-sm">
                      No events found.
                    </div>
                  ) : (
                    <table className="min-w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-gray-100">
                          {[
                            "Title",
                            "Location",
                            "Date",
                            "Tickets Sold",
                            "Revenue",
                            "Status",
                          ].map((h) => (
                            <th
                              key={h}
                              className="pb-3 pr-6 text-xs font-semibold text-gray-400 uppercase tracking-wide"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {filteredEvents.map((item) => (
                          <tr
                            key={item.id || `${item.title}-${item.date}`}
                            className="hover:bg-gray-50 transition-colors"
                          >
                            <td className="py-4 pr-6 font-medium text-gray-800 max-w-[180px] truncate">
                              {item.title || "N/A"}
                            </td>
                            <td className="py-4 pr-6 text-gray-500 max-w-[140px] truncate">
                              {item.location || "N/A"}
                            </td>
                            <td className="py-4 pr-6 text-gray-500 whitespace-nowrap">
                              {item.date
                                ? new Date(item.date).toLocaleDateString(
                                    "en-GB",
                                    {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    },
                                  )
                                : "N/A"}
                            </td>
                            <td className="py-4 pr-6 text-gray-500">
                              {item.ticketsSold ?? 0}
                            </td>
                            <td className="py-4 pr-6 text-gray-500">
                              {formatCurrency(
                                item.revenue ?? item.minPrice ?? 0,
                              )}
                            </td>
                            <td className="py-4">
                              <span
                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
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
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
