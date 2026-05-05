import { useState, useRef } from "react";
import {
  Upload,
  Calendar,
  Clock,
  MapPin,
  ChevronDown,
  Plus,
  Trash2,
  CheckCircle,
  Loader2,
  X,
} from "lucide-react";

const TABS = ["Event Information", "Select Ticket Type", "Payment Options"];
const CATEGORIES = [
  "Arts & Culture",
  "AI & Technology",
  "Food & Drinks",
  "Sports & Fitness",
  "Music & Concerts",
  "Health & Wellness",
];
const EVENT_TYPES = ["Physical", "Virtual"];
const REFUND_POLICIES = [
  { value: "DISALLOW", label: "No Refunds" },
  { value: "ALLOW", label: "Allow Refunds" },
];

const defaultTicket = () => ({
  id: Date.now(),
  name: "",
  description: "",
  price: "",
  quantity: "",
  startSelling: "",
  endSelling: "",
  type: "paid",
});

export default function CreateEvent({ token, onSuccess }) {
  const [activeTab, setActiveTab] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileRef = useRef();

  const [form, setForm] = useState({
    title: "",
    date: "",
    startTime: "",
    endTime: "",
    description: "",
    eventType: "",
    category: "",
    location: "",
    visibility: "PUBLIC",
    refundPolicy: "DISALLOW",
  });

  const [tickets, setTickets] = useState([defaultTicket()]);

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const updateTicket = (id, k, v) =>
    setTickets((ts) => ts.map((t) => (t.id === id ? { ...t, [k]: v } : t)));

  const removeTicket = (id) =>
    setTickets((ts) => ts.filter((t) => t.id !== id));

  const canProceed = () => {
    if (activeTab === 0) {
      return (
        imageFile &&
        form.title &&
        form.date &&
        form.startTime &&
        form.description &&
        form.eventType &&
        form.category
      );
    }
    return true;
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("image", imageFile);
      fd.append("title", form.title);
      fd.append("description", form.description);
      fd.append("date", new Date(form.date).toISOString());
      fd.append("startTime", form.startTime);
      if (form.endTime) fd.append("endTime", form.endTime);
      fd.append("category", form.category);
      fd.append("eventType", form.eventType);
      if (form.location) fd.append("location", form.location);
      fd.append("refundPolicy", form.refundPolicy);
      fd.append("visibility", form.visibility);

      const validTickets = tickets.filter((t) => t.name && t.quantity);
      if (validTickets.length > 0) {
        fd.append(
          "ticketTypes",
          JSON.stringify(
            validTickets.map((t) => ({
              name: t.name,
              description: t.description,
              price: t.type === "free" ? 0 : Number(t.price),
              quantity: Number(t.quantity),
              startSelling: t.startSelling
                ? new Date(t.startSelling).toISOString()
                : new Date().toISOString(),
              endSelling: t.endSelling
                ? new Date(t.endSelling).toISOString()
                : new Date(form.date).toISOString(),
              type: t.type,
            })),
          ),
        );
      }

      const res = await fetch(
        "https://shankstix-backend.shanksmediaandsoftwarecompany.com/api/organizer/events",
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        },
      );

      const data = await res.json();
      console.log("Create event response:", data);

      if (res.ok && data.success) {
        setSubmitted(true);
        if (onSuccess) onSuccess(data);
      } else {
        setError(data.message || "Failed to create event. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setActiveTab(0);
    setImageFile(null);
    setImagePreview(null);
    setForm({
      title: "",
      date: "",
      startTime: "",
      endTime: "",
      description: "",
      eventType: "",
      category: "",
      location: "",
      visibility: "PUBLIC",
      refundPolicy: "DISALLOW",
    });
    setTickets([defaultTicket()]);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-16 md:py-20 text-center px-4">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <CheckCircle className="text-green-500" size={32} />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Event Created!</h2>
        <p className="text-gray-500 text-sm max-w-xs">
          Your event has been successfully created and is now live on Shanks
          Tix.
        </p>
        <button
          onClick={resetForm}
          className="mt-6 bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors"
        >
          Create Another Event
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-0 md:px-0">
      <div className="mb-5">
        <h1 className="text-xl md:text-2xl font-bold text-gray-900">
          Manage Events
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          View and edit all your important events
        </p>
      </div>

      {/* Tabs — scrollable on mobile */}
      <div className="flex border-b border-gray-200 mb-5 overflow-x-auto scrollbar-none">
        {TABS.map((tab, i) => (
          <button
            key={tab}
            onClick={() => i < activeTab && setActiveTab(i)}
            className={`relative whitespace-nowrap px-3 md:px-4 pb-3 text-xs md:text-sm font-medium transition-colors shrink-0 ${
              i === activeTab
                ? "text-red-600"
                : i < activeTab
                  ? "text-gray-600 cursor-pointer hover:text-red-500"
                  : "text-gray-400 cursor-not-allowed"
            }`}
          >
            {tab}
            {i === activeTab && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-full" />
            )}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6">
        {/* TAB 1 */}
        {activeTab === 0 && (
          <div className="space-y-4">
            {/* Image Upload */}
            <div
              onClick={() => fileRef.current.click()}
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className="relative border-2 border-dashed border-gray-200 rounded-xl h-40 md:h-48 flex flex-col items-center justify-center cursor-pointer hover:border-red-400 hover:bg-red-50/30 transition-all overflow-hidden"
            >
              {imagePreview ? (
                <>
                  <img
                    src={imagePreview}
                    alt="preview"
                    className="absolute inset-0 w-full h-full object-cover rounded-xl"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setImageFile(null);
                      setImagePreview(null);
                    }}
                    className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1 z-10"
                  >
                    <X size={14} />
                  </button>
                </>
              ) : (
                <>
                  <Upload size={22} className="text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500 font-medium">
                    Drop your image here or browse
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Supports JPEG, PNG etc.
                  </p>
                </>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImage}
              />
            </div>

            <p className="text-red-500 text-xs">
              Final ticket price will include the platform service fee.
            </p>

            <div className="flex justify-end">
              <div className="relative">
                <select
                  value={form.visibility}
                  onChange={(e) => setField("visibility", e.target.value)}
                  className="appearance-none bg-red-50 text-red-600 text-xs font-medium pl-3 pr-7 py-1.5 rounded-full border border-red-100 cursor-pointer outline-none"
                >
                  <option value="PUBLIC">🌐 Public</option>
                  <option value="PRIVATE">🔒 Private</option>
                </select>
                <ChevronDown
                  size={12}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-red-500 pointer-events-none"
                />
              </div>
            </div>

            <input
              type="text"
              placeholder="Event name*"
              value={form.title}
              onChange={(e) => setField("title", e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-red-400 transition-colors placeholder-gray-400"
            />

            <div className="relative">
              <Calendar
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
              <input
                type="date"
                value={form.date}
                onChange={(e) => setField("date", e.target.value)}
                className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-red-400 transition-colors text-gray-700"
              />
            </div>

            {/* Time — stack on very small screens */}
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
              <div className="relative">
                <Clock
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                />
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setField("startTime", e.target.value)}
                  className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-red-400 transition-colors text-gray-700"
                />
              </div>
              <div className="relative">
                <Clock
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                />
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setField("endTime", e.target.value)}
                  className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-red-400 transition-colors text-gray-700"
                />
              </div>
            </div>

            <textarea
              placeholder="Add Event Description*"
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-red-400 transition-colors placeholder-gray-400 resize-none"
            />

            <div className="relative">
              <select
                value={form.eventType}
                onChange={(e) => setField("eventType", e.target.value)}
                className="w-full appearance-none border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-red-400 transition-colors text-gray-700 bg-white cursor-pointer"
              >
                <option value="" disabled>
                  Event Type (Physical or Virtual)*
                </option>
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
            </div>

            <div className="relative">
              <select
                value={form.category}
                onChange={(e) => setField("category", e.target.value)}
                className="w-full appearance-none border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-red-400 transition-colors text-gray-700 bg-white cursor-pointer"
              >
                <option value="" disabled>
                  Event Category*
                </option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
            </div>

            <div className="relative">
              <MapPin
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
              <input
                type="text"
                placeholder={
                  form.eventType === "Virtual"
                    ? "Virtual Meeting URL (optional)"
                    : "Add Event Location*"
                }
                value={form.location}
                onChange={(e) => setField("location", e.target.value)}
                className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-red-400 transition-colors placeholder-gray-400"
              />
            </div>

            <button
              onClick={() => setActiveTab(1)}
              disabled={!canProceed()}
              className="w-full bg-gray-300 enabled:bg-red-600 enabled:hover:bg-red-700 text-white py-3 rounded-xl text-sm font-medium transition-colors disabled:cursor-not-allowed"
            >
              Continue
            </button>
          </div>
        )}

        {/* TAB 2 */}
        {activeTab === 1 && (
          <div className="space-y-5">
            <p className="text-sm text-gray-500">
              Define the ticket types for your event. You can add multiple.
            </p>

            {tickets.map((ticket, idx) => (
              <div
                key={ticket.id}
                className="border border-gray-200 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-700">
                    Ticket {idx + 1}
                  </p>
                  {tickets.length > 1 && (
                    <button
                      onClick={() => removeTicket(ticket.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>

                <div className="flex gap-2">
                  {["paid", "free"].map((type) => (
                    <button
                      key={type}
                      onClick={() => updateTicket(ticket.id, "type", type)}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-colors ${
                        ticket.type === type
                          ? "bg-red-600 text-white border-red-600"
                          : "bg-white text-gray-500 border-gray-200 hover:border-red-300"
                      }`}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  placeholder="Ticket name*"
                  value={ticket.name}
                  onChange={(e) =>
                    updateTicket(ticket.id, "name", e.target.value)
                  }
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-red-400 transition-colors placeholder-gray-400"
                />

                <textarea
                  placeholder="Ticket description (optional)"
                  value={ticket.description}
                  onChange={(e) =>
                    updateTicket(ticket.id, "description", e.target.value)
                  }
                  rows={2}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-red-400 transition-colors placeholder-gray-400 resize-none"
                />

                <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                  {ticket.type === "paid" && (
                    <input
                      type="number"
                      placeholder="Price (₦)*"
                      value={ticket.price}
                      onChange={(e) =>
                        updateTicket(ticket.id, "price", e.target.value)
                      }
                      className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-red-400 transition-colors placeholder-gray-400"
                    />
                  )}
                  <input
                    type="number"
                    placeholder="Quantity*"
                    value={ticket.quantity}
                    onChange={(e) =>
                      updateTicket(ticket.id, "quantity", e.target.value)
                    }
                    className={`border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-red-400 transition-colors placeholder-gray-400 ${ticket.type === "free" ? "col-span-2" : ""}`}
                  />
                </div>

                <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">
                      Start Selling
                    </label>
                    <input
                      type="datetime-local"
                      value={ticket.startSelling}
                      onChange={(e) =>
                        updateTicket(ticket.id, "startSelling", e.target.value)
                      }
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400 transition-colors text-gray-700"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">
                      End Selling
                    </label>
                    <input
                      type="datetime-local"
                      value={ticket.endSelling}
                      onChange={(e) =>
                        updateTicket(ticket.id, "endSelling", e.target.value)
                      }
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400 transition-colors text-gray-700"
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              onClick={() => setTickets((ts) => [...ts, defaultTicket()])}
              className="w-full border-2 border-dashed border-gray-200 hover:border-red-400 hover:text-red-500 text-gray-400 py-3 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Plus size={16} /> Add Another Ticket Type
            </button>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setActiveTab(0)}
                className="flex-1 border border-gray-200 hover:border-red-400 text-gray-600 hover:text-red-500 py-3 rounded-xl text-sm font-medium transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => setActiveTab(2)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl text-sm font-medium transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* TAB 3 */}
        {activeTab === 2 && (
          <div className="space-y-5">
            <p className="text-sm text-gray-500">
              Set the refund policy for your event.
            </p>

            <div className="space-y-3">
              {REFUND_POLICIES.map((policy) => (
                <label
                  key={policy.value}
                  className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    form.refundPolicy === policy.value
                      ? "border-red-500 bg-red-50"
                      : "border-gray-200 hover:border-red-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="refundPolicy"
                    value={policy.value}
                    checked={form.refundPolicy === policy.value}
                    onChange={() => setField("refundPolicy", policy.value)}
                    className="accent-red-600 shrink-0"
                  />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {policy.label}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {policy.value === "DISALLOW"
                        ? "Tickets purchased are non-refundable."
                        : "Attendees can request a refund before the event."}
                    </p>
                  </div>
                </label>
              ))}
            </div>

            <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
              <p className="font-semibold text-gray-700 mb-3">Event Summary</p>
              {[
                { label: "Event", value: form.title },
                { label: "Date", value: form.date },
                { label: "Type", value: form.eventType },
                {
                  label: "Tickets",
                  value: `${tickets.filter((t) => t.name).length} type(s)`,
                },
                { label: "Visibility", value: form.visibility },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-gray-500">
                  <span>{label}</span>
                  <span className="text-gray-800 font-medium truncate max-w-[60%] text-right">
                    {value}
                  </span>
                </div>
              ))}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setActiveTab(1)}
                className="flex-1 border border-gray-200 hover:border-red-400 text-gray-600 hover:text-red-500 py-3 rounded-xl text-sm font-medium transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white py-3 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Creating...
                  </>
                ) : (
                  "Create Event"
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
