"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

type CurrencyCode = "NGN" | "USD" | "EUR" | "GBP";
type PlanCode = "STARTER" | "GROWTH" | "ENTERPRISE";
type RoomCategory = "ALL" | "SINGLE" | "SUITE" | "VILLA" | "PENTHOUSE";
type MenuCategory = "ALL" | "KITCHEN" | "BAR" | "ROOM_SERVICE";

interface BookedRange {
  bookingId: string;
  checkIn: string;
  checkOut: string;
}

interface DemoRoom {
  id: string;
  code: string;
  name: string;
  branch: "Abuja, FCT" | "Lagos State" | "Ogbomoso, Oyo State";
  category: Exclude<RoomCategory, "ALL">;
  rateNgn: number;
  rating: string;
  reviews: number;
  sizeSqm: number;
  capacityText: string;
  bedSetup: string;
  highlights: string;
  status: "AVAILABLE" | "OCCUPIED" | "RESERVED" | "BOOKED" | "HOUSEKEEPING";
  guest: string | null;
  image: string;
  bookedRanges: BookedRange[];
}

interface DemoBooking {
  id: string;
  roomCode: string;
  roomName: string;
  branch: string;
  guestName: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalNgn: number;
  paymentMode: string;
}

interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, "ALL">;
  priceNgn: number;
  eta: string;
  description: string;
}

interface DemoSessionPayload {
  tenantId: string;
  previewHost?: string;
  propertyName: string;
  contactEmail: string;
  planCode: PlanCode;
  status: "ACTIVE" | "EXPIRED" | "CONVERTED";
  startsAt: string;
  expiresAt: string;
  daysRemaining: number;
  upgradeReference: string;
  upgradeUrl: string;
  workspaceUrl?: string;
  seededSummary?: {
    rooms?: Array<{
      code: string;
      type: string;
      rateNgn: number;
      status: string;
      guest: string | null;
    }>;
  };
}

const FX_RATES: Record<CurrencyCode, { symbol: string; factor: number; label: string }> = {
  NGN: { symbol: "₦", factor: 1, label: "NGN (₦)" },
  USD: { symbol: "$", factor: 1 / 1550, label: "USD ($)" },
  EUR: { symbol: "€", factor: 1 / 1680, label: "EUR (€)" },
  GBP: { symbol: "£", factor: 1 / 1980, label: "GBP (£)" },
};

const SEEDED_ROOMS: DemoRoom[] = [
  {
    id: "rm-101",
    code: "101",
    name: "Demo Suite - Room 101",
    branch: "Abuja, FCT",
    category: "SUITE",
    rateNgn: 65000,
    rating: "4.90",
    reviews: 45,
    sizeSqm: 42,
    capacityText: "Max 2 Guests (1 Bed / 1 Bath)",
    bedSetup: "Queen Bed",
    highlights: "Free Wi-Fi, Air Conditioning, Folio Ready",
    status: "OCCUPIED",
    guest: "Amaka Obi",
    image: "/service-hospitality.jpg",
    bookedRanges: [],
  },
  {
    id: "rm-102",
    code: "102",
    name: "Demo Suite - Room 102",
    branch: "Lagos State",
    category: "SINGLE",
    rateNgn: 80000,
    rating: "4.90",
    reviews: 38,
    sizeSqm: 42,
    capacityText: "Max 2 Guests (1 Bed / 1 Bath)",
    bedSetup: "Queen Bed",
    highlights: "Smart Lock, Workspace, Express Check-In",
    status: "AVAILABLE",
    guest: null,
    image: "/service-hospitality.png",
    bookedRanges: [],
  },
  {
    id: "rm-201",
    code: "201",
    name: "Demo Villa - Room 201",
    branch: "Ogbomoso, Oyo State",
    category: "VILLA",
    rateNgn: 120000,
    rating: "4.90",
    reviews: 41,
    sizeSqm: 58,
    capacityText: "Max 4 Guests (2 Beds / 2 Baths)",
    bedSetup: "King + Twin",
    highlights: "Private Patio, Kitchenette, Late Checkout",
    status: "RESERVED",
    guest: "Tunde Lawal",
    image: "/service-hospitality.jpg",
    bookedRanges: [],
  },
];

const SEEDED_MENU: MenuItem[] = [
  {
    id: "m-1",
    name: "Smoky Jollof & Grilled Chicken",
    category: "KITCHEN",
    priceNgn: 8500,
    eta: "20 min",
    description: "Party-style basmati jollof, peppered chicken, plantain.",
  },
  {
    id: "m-2",
    name: "Chapman & Citrus Cooler",
    category: "BAR",
    priceNgn: 4500,
    eta: "8 min",
    description: "Chilled house blend with cucumber, grenadine & bitters.",
  },
  {
    id: "m-3",
    name: "Continental Breakfast Tray",
    category: "ROOM_SERVICE",
    priceNgn: 12000,
    eta: "25 min",
    description: "Croissants, farm eggs, tropical fruit, coffee or tea.",
  },
];

function calcNights(checkIn: string, checkOut: string): number {
  const start = Date.parse(checkIn);
  const end = Date.parse(checkOut);
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 1;
  return Math.max(1, Math.round((end - start) / 86_400_000));
}

function hasDateOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): boolean {
  const s1 = Date.parse(aStart);
  const e1 = Date.parse(aEnd);
  const s2 = Date.parse(bStart);
  const e2 = Date.parse(bEnd);
  if ([s1, e1, s2, e2].some(Number.isNaN)) return false;
  return s1 < e2 && s2 < e1;
}

export default function HospitalityDemoPage() {
  const autoLaunchedRef = useRef(false);
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");

  // Demo session state
  const [propertyName, setPropertyName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [planCode, setPlanCode] = useState<PlanCode>("STARTER");
  const [launching, setLaunching] = useState(false);
  const [demo, setDemo] = useState<DemoSessionPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Room search, filter & booking modal state
  const [branchFilter, setBranchFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<RoomCategory>("ALL");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [checkInDate, setCheckInDate] = useState("2026-12-30");
  const [checkOutDate, setCheckOutDate] = useState("2027-01-02");
  const [guests, setGuests] = useState("1 Guest");
  const [roomCodeQuery, setRoomCodeQuery] = useState("");
  const [rooms, setRooms] = useState<DemoRoom[]>(SEEDED_ROOMS);
  const [selectedRoom, setSelectedRoom] = useState<DemoRoom | null>(null);
  const [bookingGuestName, setBookingGuestName] = useState("");
  const [bookingGuestEmail, setBookingGuestEmail] = useState("");
  const [bookingPaymentMode, setBookingPaymentMode] = useState("Pay at Frontdesk (Demo Folio)");
  const [bookings, setBookings] = useState<DemoBooking[]>([]);
  const [bookingToast, setBookingToast] = useState<string | null>(null);

  // Menu Chart & Dispatch state
  const [menuTab, setMenuTab] = useState<MenuCategory>("ALL");
  const [selectedMenuIds, setSelectedMenuIds] = useState<string[]>(["m-1"]);
  const [dispatchBranch, setDispatchBranch] = useState("Abuja, FCT");
  const [dispatchRoomNo, setDispatchRoomNo] = useState("101");
  const [dispatchGuest, setDispatchGuest] = useState("Amaka Obi");
  const [dispatchRef, setDispatchRef] = useState("DEMO-2026-101");
  const [billingMode, setBillingMode] = useState("Add to Guest Bill (Pay Later)");
  const [dispatchNotes, setDispatchNotes] = useState("");
  const [dispatchToast, setDispatchToast] = useState<string | null>(null);

  // Upgrade & Custom Domain conversion state
  const [paymentRef, setPaymentRef] = useState("");
  const [customDomain, setCustomDomain] = useState("");
  const [converting, setConverting] = useState(false);
  const [convertMessage, setConvertMessage] = useState<string | null>(null);

  const brandTitle = demo?.propertyName || propertyName || "CentralCore";

  useEffect(() => {
    document.title = `${brandTitle} — Hospitality Demo`;
  }, [brandTitle]);

  function formatPrice(ngnAmount: number) {
    const fx = FX_RATES[currency];
    const converted = Math.round(ngnAmount * fx.factor);
    return `${fx.symbol}${converted.toLocaleString()}`;
  }

  function isRoomBookedForDates(room: DemoRoom): boolean {
    return room.bookedRanges.some((range) =>
      hasDateOverlap(checkInDate, checkOutDate, range.checkIn, range.checkOut)
    );
  }

  async function launchDemo(
    payload: {
      propertyName: string;
      contactEmail: string;
      planCode: PlanCode;
    },
    openTab = false
  ) {
    setLaunching(true);
    setError(null);
    const newTab = openTab ? window.open("", "_blank", "noopener,noreferrer") : null;

    try {
      const res = await fetch("/api/demo/hospitality/launch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        newTab?.close();
        setError(json.error || "Unable to launch demo.");
        return;
      }
      setDemo(json.demo);
      setPaymentRef(json.demo.upgradeReference || "");
      if (json.demo.previewHost) {
        setCustomDomain(json.demo.previewHost);
      }

      const apiRooms = json.demo?.seededSummary?.rooms;
      if (Array.isArray(apiRooms) && apiRooms.length > 0) {
        setRooms((prev) =>
          prev.map((room, idx) => {
            const match = apiRooms[idx];
            if (!match) return room;
            return {
              ...room,
              code: match.code || room.code,
              name: `${payload.propertyName} - Room ${match.code || room.code}`,
              rateNgn: Number(match.rateNgn) || room.rateNgn,
              status:
                match.status === "OCCUPIED" ||
                match.status === "RESERVED" ||
                match.status === "HOUSEKEEPING"
                  ? match.status
                  : "AVAILABLE",
              guest: match.guest ?? null,
              bookedRanges: [],
            };
          })
        );
      }

      if (newTab && json.demo?.workspaceUrl) {
        newTab.location.href = json.demo.workspaceUrl;
      }
    } catch {
      newTab?.close();
      setError("Network error launching the 1-week demo.");
    } finally {
      setLaunching(false);
    }
  }

  useEffect(() => {
    if (autoLaunchedRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("reference") || params.get("trxref");
    const tid = params.get("tenantId");
    if (ref) setPaymentRef(ref);
    if (tid) {
      setDemo((prev) =>
        prev
          ? { ...prev, tenantId: tid, upgradeReference: ref || prev.upgradeReference }
          : prev
      );
    }

    const auto = params.get("autolaunch") === "1";
    const prop = (params.get("property") || "").trim();
    const email = (params.get("email") || "").trim();
    const planParam = (params.get("plan") || "STARTER").toUpperCase();
    const validPlan: PlanCode =
      planParam === "GROWTH" || planParam === "ENTERPRISE" ? planParam : "STARTER";

    setPlanCode(validPlan);
    if (prop) setPropertyName(prop);
    if (email) {
      setContactEmail(email);
      setBookingGuestEmail(email);
    }

    if (auto && prop && email) {
      autoLaunchedRef.current = true;
      void launchDemo({ propertyName: prop, contactEmail: email, planCode: validPlan }, false);
    }
  }, []);

  const isExpired = useMemo(() => {
    if (!demo?.expiresAt) return false;
    return Date.parse(demo.expiresAt) <= Date.now();
  }, [demo?.expiresAt]);

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      if (branchFilter !== "ALL" && room.branch !== branchFilter) return false;
      if (categoryFilter !== "ALL" && room.category !== categoryFilter) return false;
      if (availableOnly && isRoomBookedForDates(room)) return false;
      if (
        roomCodeQuery.trim() &&
        !room.code.toLowerCase().includes(roomCodeQuery.trim().toLowerCase()) &&
        !room.name.toLowerCase().includes(roomCodeQuery.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [rooms, branchFilter, categoryFilter, availableOnly, roomCodeQuery, checkInDate, checkOutDate]);

  const filteredMenu = useMemo(() => {
    if (menuTab === "ALL") return SEEDED_MENU;
    return SEEDED_MENU.filter((m) => m.category === menuTab);
  }, [menuTab]);

  function openBookingModal(room: DemoRoom) {
    if (isExpired && demo?.status !== "CONVERTED") {
      setError("Demo expired. Complete payment to continue bookings.");
      return;
    }
    if (isRoomBookedForDates(room)) {
      setError(
        `${room.name} is already booked for ${checkInDate} → ${checkOutDate}. Adjust dates or pick another room.`
      );
      return;
    }
    setError(null);
    setSelectedRoom(room);
    setBookingGuestName(room.guest || "Walk-In Demo Guest");
    setBookingGuestEmail(contactEmail || "guest@hotel.com");
  }

  function handleConfirmBooking(e: FormEvent) {
    e.preventDefault();
    if (!selectedRoom) return;

    const currentRoom = rooms.find((r) => r.id === selectedRoom.id) || selectedRoom;
    if (isRoomBookedForDates(currentRoom)) {
      setError(
        `${currentRoom.name} is already booked for ${checkInDate} → ${checkOutDate}.`
      );
      setSelectedRoom(null);
      return;
    }

    const nights = calcNights(checkInDate, checkOutDate);
    const totalNgn = currentRoom.rateNgn * nights;
    const guestLabel = bookingGuestName.trim() || "Demo Guest";
    const bookingId = `BK-${Date.now().toString().slice(-5)}`;

    setRooms((prev) =>
      prev.map((r) =>
        r.id === currentRoom.id
          ? {
              ...r,
              status: "BOOKED",
              guest: guestLabel,
              bookedRanges: [
                ...r.bookedRanges,
                { bookingId, checkIn: checkInDate, checkOut: checkOutDate },
              ],
            }
          : r
      )
    );
    setBookings((prev) => [
      {
        id: bookingId,
        roomCode: currentRoom.code,
        roomName: currentRoom.name,
        branch: currentRoom.branch,
        guestName: guestLabel,
        guestEmail: bookingGuestEmail.trim(),
        checkIn: checkInDate,
        checkOut: checkOutDate,
        nights,
        totalNgn,
        paymentMode: bookingPaymentMode,
      },
      ...prev,
    ]);
    setDispatchBranch(currentRoom.branch);
    setDispatchRoomNo(currentRoom.code);
    setDispatchGuest(guestLabel);
    setDispatchRef(bookingId);
    setBookingToast(
      `Booking ${bookingId} confirmed for ${currentRoom.name} (${checkInDate} → ${checkOutDate}, ${nights} night(s), ${formatPrice(totalNgn)}). Room is now blocked for those dates.`
    );
    setSelectedRoom(null);
  }

  function toggleMenuItem(id: string) {
    setSelectedMenuIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleMenuDispatch(e: FormEvent) {
    e.preventDefault();
    if (isExpired && demo?.status !== "CONVERTED") {
      setError("Demo expired. Upgrade to continue kitchen & frontdesk alerts.");
      return;
    }
    setError(null);
    const items = SEEDED_MENU.filter((m) => selectedMenuIds.includes(m.id));
    setDispatchToast(
      `Dispatched ${items.length || 1} item(s) to Kitchen & Frontdesk for Room ${dispatchRoomNo} (${dispatchBranch}) — ${billingMode}.`
    );
    setDispatchNotes("");
  }

  async function handleLaunchSubmit(e: FormEvent) {
    e.preventDefault();
    await launchDemo({ propertyName, contactEmail, planCode }, true);
  }

  async function handleConvertSubmit(e: FormEvent) {
    e.preventDefault();
    if (!demo) return;
    setConverting(true);
    setError(null);
    setConvertMessage(null);
    try {
      const res = await fetch("/api/demo/hospitality/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId: demo.tenantId,
          reference: paymentRef.trim(),
          customDomain: customDomain.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Conversion failed.");
        return;
      }
      setConvertMessage(json.message);
      setDemo((prev) => (prev ? { ...prev, status: "CONVERTED" } : prev));
    } catch {
      setError("Network error converting demo.");
    } finally {
      setConverting(false);
    }
  }

  const modalNights = selectedRoom ? calcNights(checkInDate, checkOutDate) : 1;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917] pt-20 sm:pt-24">
      {/* TOP DEMO UTILITY BAR */}
      <div className="bg-[#161513] text-[#E7E5E4] text-xs border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-[#D4A55A] font-semibold shrink-0">1-WEEK DEMO</span>
            <span className="text-stone-500">•</span>
            <span className="truncate">
              {demo
                ? `${demo.previewHost || demo.tenantId} · Expires ${new Date(demo.expiresAt).toLocaleDateString()}`
                : "Seeded Multi-Branch Hospitality Sandbox"}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {demo?.workspaceUrl && (
              <a
                href={demo.workspaceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-stone-800 text-white border border-stone-600 font-semibold px-3 py-1 rounded hover:bg-stone-700 transition"
              >
                Open Portal Tab
              </a>
            )}
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-stone-800 text-white border border-stone-700 rounded px-2 py-1 text-xs"
            >
              {Object.entries(FX_RATES).map(([code, meta]) => (
                <option key={code} value={code}>
                  {meta.label}
                </option>
              ))}
            </select>
            <a
              href="#upgrade-domain"
              className="bg-[#C89B54] text-[#161513] font-bold px-3 py-1 rounded hover:bg-[#b88a43] transition"
            >
              Upgrade &amp; Domain
            </a>
          </div>
        </div>
      </div>

      {/* DEMO SUB-HEADER */}
      <header className="z-20 bg-[#FAF8F5] border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#1C1917] truncate">
              {brandTitle}
            </span>
            <span className="text-[11px] uppercase tracking-[0.2em] text-stone-500 shrink-0">
              Vacation Home Demo
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-700">
            <a href="#rooms" className="hover:text-[#C89B54] transition">
              Rooms
            </a>
            <a href="#menu-chart" className="hover:text-[#C89B54] transition">
              Menu Chart
            </a>
            <a href="#standards" className="hover:text-[#C89B54] transition">
              Services
            </a>
            <a href="#upgrade-domain" className="hover:text-[#C89B54] transition">
              Convert to Paid
            </a>
            <Link href="/hospitality" className="text-[#C89B54] font-semibold">
              Plans
            </Link>
          </nav>

          <a
            href={demo?.upgradeUrl || "#upgrade-domain"}
            className="bg-[#C89B54] text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded hover:bg-[#b0833d] transition shrink-0"
          >
            {demo ? "Pay to Continue" : "Launch Demo"}
          </a>
        </div>
      </header>

      {/* HERO + AVAILABILITY WIDGET */}
      <section className="relative bg-[#1B1917] text-white overflow-hidden">
        <img
          src="/service-hospitality.jpg"
          alt="Hospitality Suite"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E0B56B]">
              Seeded 7-Day Trial • Abuja • Lagos • Ogbomoso
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08]">
              {brandTitle} Hospitality Across Nigeria.
            </h1>
            <p className="text-stone-200 text-base sm:text-lg max-w-2xl leading-relaxed">
              Test live room availability, online guest check-in, Kitchen &amp;
              Frontdesk menu dispatch, and multi-currency folios for 7 days.
              Ready to go live? Click the payment link to bind your custom domain.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#rooms"
                className="bg-[#C89B54] text-[#161513] font-bold px-6 py-3 rounded text-sm hover:bg-[#b88a43] transition"
              >
                Explore Rooms
              </a>
              <a
                href="#menu-chart"
                className="bg-[#161513]/90 border border-white/25 text-white font-semibold px-6 py-3 rounded text-sm hover:bg-white/10 transition"
              >
                Menu Chart
              </a>
              {demo?.upgradeUrl && (
                <a
                  href={demo.upgradeUrl}
                  className="bg-emerald-600 text-white font-semibold px-6 py-3 rounded text-sm hover:bg-emerald-500 transition"
                >
                  Paystack Upgrade Link
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white text-[#1C1917] rounded-xl p-6 shadow-2xl space-y-4">
            {!demo ? (
              <>
                <h2 className="font-serif text-2xl font-bold">
                  Launch Your 1-Week Demo
                </h2>
                <p className="text-xs text-stone-500">
                  Opens your branded login portal in a new tab and seeds rooms,
                  folios, and your upgrade link.
                </p>
                <form onSubmit={handleLaunchSubmit} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={propertyName}
                    onChange={(e) => setPropertyName(e.target.value)}
                    placeholder="Hotel / Property Name"
                    className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded"
                  />
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="manager@hotel.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded"
                  />
                  <select
                    value={planCode}
                    onChange={(e) => setPlanCode(e.target.value as PlanCode)}
                    className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded bg-white"
                  >
                    <option value="STARTER">STARTER Tier Preset</option>
                    <option value="GROWTH">GROWTH Tier Preset</option>
                    <option value="ENTERPRISE">ENTERPRISE Tier Preset</option>
                  </select>
                  <button
                    type="submit"
                    disabled={launching}
                    className="w-full py-3 rounded bg-[#C89B54] text-white font-bold text-sm hover:bg-[#b0833d] disabled:opacity-60 cursor-pointer"
                  >
                    {launching ? "Seeding Workspace..." : "Launch Demo in New Tab"}
                  </button>
                </form>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-bold">
                    Check Room Availability
                  </h2>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded bg-amber-100 text-amber-900">
                    {demo.daysRemaining}d Left
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3 text-xs">
                  <div>
                    <label className="font-semibold text-stone-600 block mb-1">
                      DESTINATION LOCATION
                    </label>
                    <select
                      value={branchFilter}
                      onChange={(e) => setBranchFilter(e.target.value)}
                      className="w-full border border-stone-300 rounded px-3 py-2 bg-white text-sm"
                    >
                      <option value="ALL">All Locations (Abuja, Lagos, Ogbomoso)</option>
                      <option value="Abuja, FCT">Abuja, FCT</option>
                      <option value="Lagos State">Lagos State</option>
                      <option value="Ogbomoso, Oyo State">Ogbomoso, Oyo State</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="font-semibold text-stone-600 block mb-1">
                        CHECK-IN
                      </label>
                      <input
                        type="date"
                        value={checkInDate}
                        onChange={(e) => setCheckInDate(e.target.value)}
                        className="w-full border border-stone-300 rounded px-2.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-stone-600 block mb-1">
                        CHECK-OUT
                      </label>
                      <input
                        type="date"
                        value={checkOutDate}
                        onChange={(e) => setCheckOutDate(e.target.value)}
                        className="w-full border border-stone-300 rounded px-2.5 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="font-semibold text-stone-600 block mb-1">
                        GUESTS
                      </label>
                      <select
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                        className="w-full border border-stone-300 rounded px-2.5 py-2 bg-white text-sm"
                      >
                        <option>1 Guest</option>
                        <option>2 Guests</option>
                        <option>4 Guests</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-semibold text-stone-600 block mb-1">
                        ROOM / CODE
                      </label>
                      <input
                        type="text"
                        value={roomCodeQuery}
                        onChange={(e) => setRoomCodeQuery(e.target.value)}
                        placeholder="e.g. 101"
                        className="w-full border border-stone-300 rounded px-2.5 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <a
                    href="#rooms"
                    className="w-full text-center py-3 rounded bg-[#C89B54] text-white font-bold text-xs tracking-wider uppercase hover:bg-[#b0833d] transition"
                  >
                    Show Matching Rooms ({filteredRooms.length})
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* EXPIRY & TOAST BANNERS */}
      {(isExpired && demo?.status !== "CONVERTED") || bookingToast || error ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-2">
          {isExpired && demo?.status !== "CONVERTED" && (
            <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold flex flex-wrap items-center justify-between gap-3">
              <span>Your 1-week demo period has ended. Pay to continue and set your custom domain.</span>
              <a href="#upgrade-domain" className="underline font-bold">
                Upgrade Now
              </a>
            </div>
          )}
          {bookingToast && (
            <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm font-medium">
              {bookingToast}
            </div>
          )}
          {error && (
            <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
              {error}
            </div>
          )}
        </div>
      ) : null}

      {/* BRANCH STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { city: "ABUJA", title: "Abuja, FCT", sub: "demo.abuja-property.com" },
            { city: "LAGOS", title: "Lagos State", sub: "demo.lagos-property.com" },
            { city: "OGBOMOSO", title: "Ogbomoso, Oyo State", sub: "demo.ogbomoso-property.com" },
          ].map((loc) => (
            <button
              key={loc.city}
              type="button"
              onClick={() =>
                setBranchFilter((prev) => (prev === loc.title ? "ALL" : loc.title))
              }
              className={`text-left p-5 rounded-xl border transition cursor-pointer ${
                branchFilter === loc.title
                  ? "bg-white border-[#C89B54] ring-1 ring-[#C89B54]"
                  : "bg-white border-stone-200 hover:border-stone-300"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-stone-400">
                <span>{loc.city}</span>
                <span>{branchFilter === loc.title ? "Clear Filter" : "Filter Location"}</span>
              </div>
              <p className="font-serif text-xl font-bold mt-1">{loc.title}</p>
              <p className="text-xs text-stone-500 mt-0.5">{loc.sub}</p>
            </button>
          ))}
        </div>
      </section>

      {/* ROOMS & VACATION APARTMENTS */}
      <section
        id="rooms"
        className="scroll-mt-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#C89B54] font-semibold">
              Seeded Inventory
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold">
              Rooms &amp; Vacation Apartments
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {(
              [
                ["ALL", "All"],
                ["SINGLE", "Single Room"],
                ["SUITE", "Hotel Suite"],
                ["VILLA", "Vacation Villa"],
                ["PENTHOUSE", "Penthouse Apartment"],
              ] as Array<[RoomCategory, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategoryFilter(key)}
                className={`px-3.5 py-2 rounded-full border transition cursor-pointer ${
                  categoryFilter === key
                    ? "bg-[#C89B54] text-white border-[#C89B54]"
                    : "bg-white text-stone-700 border-stone-200 hover:border-stone-300"
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAvailableOnly((prev) => !prev)}
              className={`px-3.5 py-2 rounded-full border transition cursor-pointer ${
                availableOnly
                  ? "bg-[#161513] text-white border-[#161513]"
                  : "bg-white text-stone-700 border-stone-200 hover:border-stone-300"
              }`}
            >
              {availableOnly ? "Showing Available Only" : "Hide Booked for Dates"}
            </button>
            {branchFilter !== "ALL" && (
              <button
                type="button"
                onClick={() => setBranchFilter("ALL")}
                className="px-3.5 py-2 rounded-full border border-stone-300 bg-stone-100 text-stone-800 cursor-pointer"
              >
                Show All Branches
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredRooms.map((room) => {
            const bookedForDates = isRoomBookedForDates(room);
            const displayStatus = bookedForDates ? "BOOKED" : room.status;

            return (
              <div
                key={room.id}
                className={`bg-white rounded-xl border overflow-hidden flex flex-col justify-between ${
                  bookedForDates ? "border-stone-300 opacity-85" : "border-stone-200"
                }`}
              >
                <div>
                  <div className="relative h-52 bg-stone-900">
                    <img
                      src={room.image}
                      alt={room.name}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-3 left-3 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded ${
                        bookedForDates ? "bg-rose-700" : "bg-stone-900/85"
                      }`}
                    >
                      {displayStatus}
                    </span>
                    <button
                      type="button"
                      disabled={bookedForDates}
                      onClick={() => openBookingModal(room)}
                      className={`absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded ${
                        bookedForDates
                          ? "bg-stone-500 text-stone-200 cursor-not-allowed"
                          : "bg-[#C89B54] text-white cursor-pointer"
                      }`}
                    >
                      {bookedForDates ? "Unavailable" : "Instant Book"}
                    </button>
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs text-stone-500">
                      <span>{room.branch}</span>
                      <span className="text-[#C89B54] font-semibold">
                        ★ {room.rating} ({room.reviews} reviews)
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-bold">{room.name}</h3>
                    <p className="text-lg font-bold text-[#C89B54]">
                      {formatPrice(room.rateNgn)}{" "}
                      <span className="text-xs font-normal text-stone-500">
                        / per night
                      </span>
                    </p>

                    <dl className="text-xs border-t border-stone-100 pt-3 space-y-1.5">
                      <div className="flex justify-between">
                        <dt className="text-stone-400">Size:</dt>
                        <dd className="font-medium">{room.sizeSqm} sqm</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-stone-400">Capacity:</dt>
                        <dd className="font-medium">{room.capacityText}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-stone-400">Bed Setup:</dt>
                        <dd className="font-medium">{room.bedSetup}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-stone-400">Highlights:</dt>
                        <dd className="font-medium truncate">{room.highlights}</dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <button
                    type="button"
                    disabled={bookedForDates}
                    onClick={() => openBookingModal(room)}
                    className={`w-full py-2.5 rounded border text-xs font-bold uppercase tracking-wider transition ${
                      bookedForDates
                        ? "border-stone-200 bg-stone-100 text-stone-400 cursor-not-allowed"
                        : "border-stone-300 hover:bg-stone-50 cursor-pointer"
                    }`}
                  >
                    {bookedForDates
                      ? `Booked (${checkInDate} → ${checkOutDate})`
                      : "View Details & Book"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {bookings.length > 0 && (
          <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
            <h3 className="font-serif text-lg font-bold">
              Recent Demo Reservations ({bookings.length})
            </h3>
            <div className="divide-y divide-stone-100 text-xs">
              {bookings.map((b) => (
                <div key={b.id} className="py-2.5 flex flex-wrap justify-between gap-2">
                  <div>
                    <span className="font-bold">{b.id}</span> · {b.roomName} ({b.branch}) —{" "}
                    <span>{b.guestName}</span>
                  </div>
                  <div className="font-semibold text-[#C89B54]">
                    {b.checkIn} → {b.checkOut} · {formatPrice(b.totalNgn)} · {b.paymentMode}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ROOM BOOKING MODAL */}
      {selectedRoom && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89B54] font-bold">
                  {selectedRoom.branch} · Room {selectedRoom.code}
                </p>
                <h3 className="font-serif text-2xl font-bold mt-0.5">
                  {selectedRoom.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRoom(null)}
                className="text-xs font-bold text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleConfirmBooking} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-600 block mb-1">
                    Check-In
                  </label>
                  <input
                    type="date"
                    required
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    className="w-full border border-stone-300 rounded px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-600 block mb-1">
                    Check-Out
                  </label>
                  <input
                    type="date"
                    required
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="w-full border border-stone-300 rounded px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-600 block mb-1">
                    Guest Name
                  </label>
                  <input
                    type="text"
                    required
                    value={bookingGuestName}
                    onChange={(e) => setBookingGuestName(e.target.value)}
                    className="w-full border border-stone-300 rounded px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-stone-600 block mb-1">
                    Guest Email
                  </label>
                  <input
                    type="email"
                    required
                    value={bookingGuestEmail}
                    onChange={(e) => setBookingGuestEmail(e.target.value)}
                    className="w-full border border-stone-300 rounded px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-stone-600 block mb-1">
                  Folio / Payment Mode
                </label>
                <select
                  value={bookingPaymentMode}
                  onChange={(e) => setBookingPaymentMode(e.target.value)}
                  className="w-full border border-stone-300 rounded px-3 py-2 bg-white text-sm"
                >
                  <option>Pay at Frontdesk (Demo Folio)</option>
                  <option>Hold Card / Paystack Reference</option>
                </select>
              </div>

              <div className="bg-[#FAF8F5] border border-stone-200 rounded-xl p-3.5 flex items-center justify-between text-sm">
                <span className="text-stone-600">
                  {modalNights} night(s) × {formatPrice(selectedRoom.rateNgn)}
                </span>
                <span className="font-bold text-[#1C1917]">
                  {formatPrice(selectedRoom.rateNgn * modalNights)}
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded bg-[#C89B54] text-white font-bold text-sm hover:bg-[#b0833d] transition cursor-pointer"
              >
                Confirm Demo Booking
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MENU CHART + KITCHEN & FRONTDESK DISPATCH */}
      <section
        id="menu-chart"
        className="scroll-mt-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C89B54] font-semibold">
            Demo Menu Chart • Kitchen, Bar &amp; Room Service
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold">
              Available Menu Chart
            </h2>
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              {(
                [
                  ["ALL", "All"],
                  ["KITCHEN", "Kitchen"],
                  ["BAR", "Bar"],
                  ["ROOM_SERVICE", "Room Service"],
                ] as Array<[MenuCategory, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMenuTab(key)}
                  className={`px-3.5 py-1.5 rounded-full border cursor-pointer ${
                    menuTab === key
                      ? "bg-[#1C1917] text-white border-[#1C1917]"
                      : "bg-white text-stone-700 border-stone-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredMenu.map((item) => {
              const checked = selectedMenuIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleMenuItem(item.id)}
                  className={`w-full text-left p-4 rounded-xl border transition flex items-center justify-between gap-4 cursor-pointer ${
                    checked
                      ? "bg-amber-50/70 border-[#C89B54]"
                      : "bg-white border-stone-200"
                  }`}
                >
                  <div>
                    <p className="font-serif text-lg font-bold">{item.name}</p>
                    <p className="text-xs text-stone-500">{item.description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-[#C89B54]">
                      {formatPrice(item.priceNgn)}
                    </p>
                    <p className="text-[11px] text-stone-400">{item.eta}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={handleMenuDispatch}
          className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-6 space-y-4"
        >
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89B54] font-bold">
            Kitchen &amp; Frontdesk Dispatch
          </p>
          <h3 className="font-serif text-2xl font-bold">Send Menu Request</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="font-semibold text-stone-600 block mb-1">
                Branch Location
              </label>
              <select
                value={dispatchBranch}
                onChange={(e) => setDispatchBranch(e.target.value)}
                className="w-full border border-stone-300 rounded px-3 py-2 bg-white text-sm"
              >
                <option>Abuja, FCT</option>
                <option>Lagos State</option>
                <option>Ogbomoso, Oyo State</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-stone-600 block mb-1">
                Reference Room Number *
              </label>
              <input
                required
                value={dispatchRoomNo}
                onChange={(e) => setDispatchRoomNo(e.target.value)}
                className="w-full border border-stone-300 rounded px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold text-stone-600 block mb-1">
                Guest Name *
              </label>
              <input
                required
                value={dispatchGuest}
                onChange={(e) => setDispatchGuest(e.target.value)}
                className="w-full border border-stone-300 rounded px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="font-semibold text-stone-600 block mb-1">
                Booking Ref (Optional)
              </label>
              <input
                value={dispatchRef}
                onChange={(e) => setDispatchRef(e.target.value)}
                className="w-full border border-stone-300 rounded px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="font-semibold text-stone-600 block mb-1">
              Billing / Payment Status
            </label>
            <select
              value={billingMode}
              onChange={(e) => setBillingMode(e.target.value)}
              className="w-full border border-stone-300 rounded px-3 py-2 bg-white text-sm"
            >
              <option>Add to Guest Bill (Pay Later)</option>
              <option>Paid Online (Demo Folio)</option>
            </select>
          </div>

          <div className="text-xs">
            <label className="font-semibold text-stone-600 block mb-1">
              Special Notes (Optional)
            </label>
            <input
              value={dispatchNotes}
              onChange={(e) => setDispatchNotes(e.target.value)}
              placeholder="Spice level, allergies, delivery note..."
              className="w-full border border-stone-300 rounded px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded bg-[#C89B54] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#b0833d] transition cursor-pointer"
          >
            Send to Kitchen &amp; Frontdesk
          </button>

          {dispatchToast && (
            <p className="text-xs font-semibold text-emerald-700">
              {dispatchToast}
            </p>
          )}
        </form>
      </section>

      {/* HOSPITALITY STANDARDS */}
      <section
        id="standards"
        className="scroll-mt-28 bg-[#F3EFE8] border-y border-stone-200 py-14 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <p className="text-xs uppercase tracking-[0.22em] text-[#C89B54] font-semibold">
              Hospitality Standards
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold">
              Designed for Comfort &amp; Peace of Mind
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Three Nigerian Locations",
                desc: "Abuja, Lagos, and Ogbomoso properties with rooms & apartments and clear nightly rates.",
              },
              {
                title: "Kitchen, Bar & Room Service",
                desc: "Order meals, drinks, and room service with automatic Kitchen & Frontdesk alerts.",
              },
              {
                title: "Instant Booking & Receipts",
                desc: "Real-time date availability, transparent fee breakdowns, and downloadable receipts.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="bg-white rounded-xl border border-stone-200 p-6 space-y-2"
              >
                <h3 className="font-serif text-xl font-bold">{card.title}</h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* UPGRADE & CUSTOM DOMAIN CONVERSION */}
      <section
        id="upgrade-domain"
        className="scroll-mt-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14"
      >
        <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#C89B54] font-bold">
                Convert Demo to Production
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                Pay via Link &amp; Bind Your Custom Domain
              </h2>
            </div>
            {demo?.upgradeUrl && (
              <a
                href={demo.upgradeUrl}
                className="px-5 py-3 rounded bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-500 transition"
              >
                Open Paystack Payment Link
              </a>
            )}
          </div>

          <form
            onSubmit={handleConvertSubmit}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            <input
              type="text"
              required
              value={paymentRef}
              onChange={(e) => setPaymentRef(e.target.value)}
              placeholder="Paid Paystack Reference"
              className="px-3.5 py-2.5 text-sm border border-stone-300 rounded"
            />
            <input
              type="text"
              required
              value={customDomain}
              onChange={(e) => setCustomDomain(e.target.value)}
              placeholder="bookings.yourhotel.com"
              className="px-3.5 py-2.5 text-sm border border-stone-300 rounded"
            />
            <button
              type="submit"
              disabled={converting || !demo}
              className="px-4 py-2.5 rounded bg-[#161513] text-white text-sm font-bold hover:bg-stone-800 disabled:opacity-50 cursor-pointer"
            >
              {converting ? "Activating..." : "Activate Domain & Plan"}
            </button>
          </form>

          {convertMessage && (
            <p className="text-sm font-semibold text-emerald-700">
              {convertMessage}
            </p>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#161513] text-stone-300 py-12 px-4 sm:px-6 lg:px-8 text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-white/10 pb-8">
          <div className="space-y-2">
            <p className="font-serif text-2xl text-white font-bold">
              {brandTitle}
              <span className="text-[#C89B54]">.</span>
            </p>
            <p className="text-stone-400">
              CentralCore multi-tenant hospitality demo migrating cleanly into
              custom client domains.
            </p>
          </div>
          <div className="space-y-1">
            <p className="uppercase tracking-wider text-stone-400 font-semibold mb-2">
              Locations &amp; Contacts
            </p>
            <p>Abuja: 09160914077 • info@ctistech.com</p>
            <p>Lagos: 09011883185 • support@ctistech.com</p>
          </div>
          <div className="space-y-1">
            <p className="uppercase tracking-wider text-stone-400 font-semibold mb-2">
              Multi-Currency &amp; Payments
            </p>
            <p>
              NGN (₦), USD ($), EUR (€), GBP (£) with Paystack verification and
              custom-domain cutover.
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-6 flex justify-between text-stone-500">
          <span>© 2026 CentralCore Hospitality Demo</span>
          <span>Abuja • Lagos • Ogbomoso</span>
        </div>
      </footer>
    </div>
  );
}