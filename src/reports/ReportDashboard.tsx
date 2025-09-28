import React, { useMemo } from "react";
import KPI from "./widgets/KPI";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from "recharts";
import {
  format, parseISO, isSameYear, startOfDay, addDays, isWithinInterval
} from "date-fns";
import "../index.css";
import { useSelector } from "react-redux";
import useSession from "./useSession";

type Booking = {
  id: string;
  facility: "Conference Room A" | "Conference Room B" | "Auditorium" | "Cafeteria";
  date: string;
  slot: string;
  status: "Pending" | "Approved" | "Cancelled";
  createdAt?: string;
  user?: { id: number; name: string; email: string };
};

const FACILITIES = ["Conference Room A", "Conference Room B", "Auditorium", "Cafeteria"] as const;
const SLOTS = ["09:00–10:00", "10:00–11:00", "11:00–12:00", "14:00–15:00", "15:00–16:00"] as const;

const RATE: Record<typeof FACILITIES[number], number> = {
  "Conference Room A": 1500,
  "Conference Room B": 1200,
  "Auditorium": 3000,
  "Cafeteria": 800,
};

const FACILITY_COLORS: Record<typeof FACILITIES[number], string> = {
  "Conference Room A": "#60a5fa",
  "Conference Room B": "#34d399",
  "Auditorium": "#f59e0b",
  "Cafeteria": "#f472b6",
};

function formatLakhs(num: number) {
  if (num <= 0) return "₹0.00L";
  const lakhs = num / 100000;
  return `₹${lakhs.toFixed(2)}L`;
}

export default function ReportDashboard() {
  const user: any = useSession();
  const userBookings: Booking[] = useSelector((s: any) => s.bookings?.all ?? []);

  const all = useMemo(() => {
    if (!user?.email) return [];
    if (user.email === "admin@example.com") return userBookings; // admin sees all
    return userBookings.filter((b: any) => b.user?.email === user.email);
  }, [userBookings, user]);

  const {
    windowBookings,
    cancelCount,
    utilPercent,
    totalRevenue,
    monthlyRevenue,
    bookingsByDay,
    facilityShare,
  } = useMemo(() => {
    const today = startOfDay(new Date());
    const clean = all.filter((b) => FACILITIES.includes(b.facility));

    const thisYear = clean.filter((b) => isSameYear(parseISO(b.date), today));
    const totalRevenue = thisYear.reduce((sum, b) => sum + (RATE[b.facility] || 0), 0);

    const monthlyRevenue = Array.from({ length: 12 }, (_, m) => {
      const value = thisYear
        .filter((b) => parseISO(b.date).getMonth() === m)
        .reduce((s, b) => s + (RATE[b.facility] || 0), 0);
      return { month: format(new Date(today.getFullYear(), m, 1), "MMM"), value };
    });

    const start = today;
    const end = startOfDay(addDays(today, 13));
    const windowBookings = clean.filter((b) =>
      isWithinInterval(startOfDay(parseISO(b.date)), { start, end })
    );

    const dayMs = 86_400_000;
    const counts = Array(14).fill(0);
    windowBookings.forEach((b) => {
      if (b.status === "Cancelled") return;
      const idx = Math.floor((+startOfDay(parseISO(b.date)) - +start) / dayMs);
      if (idx >= 0 && idx < 14) counts[idx] += 1;
    });
    const bookingsByDay = counts.map((count, i) => ({ day: `D${i + 1}`, count }));

    const facilityShareMap = FACILITIES.reduce<Record<string, number>>(
      (acc, f) => ({ ...acc, [f]: 0 }),
      {}
    );
    windowBookings.forEach((b) => {
      if (b.status !== "Cancelled") facilityShareMap[b.facility] += 1;
    });
    const facilityShare = FACILITIES.map((f) => ({ name: f, value: facilityShareMap[f] }));

    const cancelCount = windowBookings.filter((b) => b.status === "Cancelled").length;
    const activeBookings = windowBookings.filter((b) => b.status !== "Cancelled").length;

    const capacity14 = FACILITIES.length * SLOTS.length * 14;
    const utilPercent = capacity14 > 0 ? Math.round((activeBookings / capacity14) * 100) : 0;

    return {
      windowBookings,
      cancelCount,
      utilPercent,
      totalRevenue,
      monthlyRevenue,
      bookingsByDay,
      facilityShare,
    };
  }, [all]);

  const hasData = all.length > 0;

  return (
    <section
      className="
        mx-auto max-w-7xl
        space-y-5 sm:space-y-6
        p-3 sm:p-4 lg:p-6
      "
      aria-label="Reports and analytics dashboard"
    >
      {/* KPIs */}
      <div
        className="
          grid gap-3 sm:gap-4
          grid-cols-1 sm:grid-cols-2 lg:grid-cols-4
        "
      >
        <KPI label="Total Revenue" value={hasData ? formatLakhs(totalRevenue) : "N/A"} />
        <KPI label="Bookings (Next 14d)" value={hasData ? windowBookings.length : "--"} />
        <KPI label="Avg. Utilization" value={hasData ? `${utilPercent}%` : "--"} />
        <KPI
          label="Cancellation Rate"
          value={
            hasData
              ? `${
                  windowBookings.length
                    ? ((cancelCount / windowBookings.length) * 100).toFixed(1)
                    : 0
                }%`
              : "--"
          }
        />
      </div>

      {/* Charts */}
      <div
        className="
          grid gap-4 sm:gap-6
          grid-cols-1 lg:grid-cols-2
          items-stretch
        "
      >
        {/* Monthly Revenue */}
        <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5 lg:p-6">
          <div className="mb-2 text-xs sm:text-sm text-teal-200/80">Monthly Revenue</div>
          <div className="h-56 sm:h-64 lg:h-72 overflow-hidden">
            {hasData ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No revenue data available" />
            )}
          </div>
        </div>

        {/* Bookings by Day */}
        <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5 lg:p-6">
          <div className="mb-2 text-xs sm:text-sm text-teal-200/80">Bookings (Next 14 days)</div>
          <div className="h-56 sm:h-64 lg:h-72 overflow-hidden">
            {hasData ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bookingsByDay}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No bookings data available" />
            )}
          </div>
        </div>

        {/* Facility Utilization */}
        <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5 lg:p-6 lg:col-span-2">
          <div className="mb-2 text-xs sm:text-sm text-teal-200/80">
            Facility Utilization (Share)
          </div>
          <div className="h-64 sm:h-72 lg:h-80 overflow-hidden">
            {hasData ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={facilityShare}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={110}
                    label={({ name, value }) => (value ? `${value}` : "")}
                    // TS note: Recharts types are a bit loose here; boolean is fine.
                    labelLine
                    stroke="rgba(255,255,255,0.25)"
                  >
                    {facilityShare.map((d) => (
                      <Cell
                        key={d.name}
                        fill={FACILITY_COLORS[d.name as keyof typeof FACILITY_COLORS]}
                      />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip
                    formatter={(val: number, _key, entry: any) => [
                      val,
                      entry?.payload?.name ?? "Facility",
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No facility utilization data available" />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Tiny, reusable empty state ---------- */
function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-center text-xs sm:text-sm text-gray-300/80">
        {message}
      </div>
    </div>
  );
}
