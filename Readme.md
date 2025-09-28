# Reporting App – Analytics & Charts (React + TypeScript + Recharts + Module Federation)

This repository contains the **reporting micro‑frontend**. It renders KPIs and charts for bookings usage/health and is designed to be **pluggable** into the host via Webpack Module Federation. The app can read data from its own API/mock store or consume booking data provided by the host.

---

## ✨ Features

* **ReportDashboard** – KPI widgets + charts (line, bar, pie) using **Recharts**
* **Time & facility filters** – date range, facility selection, status filters
* **Derived metrics** – totals, YoY/period deltas, utilization, cancellations
* **Admin‑aware view** – allow only Admin (e.g., `admin@example.com`) in host guard
* **Tailwind CSS** – modern responsive layout
* **Module Federation expose** – the host imports `./ReportDashboard` at runtime

---

## 🧱 Tech Stack

* **React 18 + TypeScript**
* **Recharts** (charts)
* **Webpack 5 Module Federation**
* **Tailwind CSS**

---

## 📁 Folder Structure (reporting‑app)

```
├─ public/
│  └─ index.html
├─ src/
│  ├─ components/
│  │   ├─ ReportDashboard.tsx
│  │   ├─ widgets/
│  │   │   ├─ KPI.tsx
│  │   │   └─ Charts.tsx (Line/Bar/Pie wrappers)
│  ├─ hooks/
│  │   └─ useReportingData.ts (adapts host or local data)
│  ├─ types.ts (Booking, KPI, filters)
│  ├─ bootstrap.tsx
│  └─ index.ts
├─ webpack.config.js
├─ package.json
└─ README.md
```

---

## ⚙️ Module Federation Config (reporting‑app)

```js
new ModuleFederationPlugin({
  name: "reportingApp",
  filename: "remoteEntry.js",
  exposes: {
    "./ReportDashboard": "./src/components/ReportDashboard"
  },
  shared: {
    react: { singleton: true, requiredVersion: deps.react },
    "react-dom": { singleton: true, requiredVersion: deps["react-dom"] }
  }
});
```

---

## 🔌 Exposed Module & Contract

* **`./ReportDashboard`** – the main analytics page. Accepts either:

  * **`bookings?: Booking[]`** – host‑provided data array; **or**
  * **`dataSource?: "host" | "local"`** – when omitted or set to `local`, the MFE uses its own mock/provider.

**Booking (shape)**

```ts
export type Booking = {
  id: string;
  facility: "Conference Room A" | "Conference Room B" | "Auditorium" | "Cafeteria";
  date: string;        // YYYY-MM-DD
  slot: string;        // e.g., "09:00–10:00"
  status: "Pending" | "Approved" | "Cancelled";
  createdAt?: string;  // ISO
  user?: { id: number; name: string; email: string };
};
```

---

## 🧠 Data & Filters

* Filters are applied client‑side: date range, facility list, status list.
* KPIs compute totals and **diffs** vs previous comparable period.
* Charts render:

  * **Line**: bookings over time (by day/week)
  * **Bar**: bookings per facility
  * **Pie**: status split (Approved/Pending/Cancelled)

> The dashboard gracefully handles **empty datasets** with placeholders and explanatory text (no ugly blanks).

---

## 🔐 Role‑Based Access (recommended with host)

The host should guard the route so only Admin can navigate to reporting:

```ts
const isAdmin = (u?: { email?: string }) => u?.email === "admin@example.com";
```

---

## 🧰 Local Development

### Prereqs

* Node 18+

### Install & Run

```bash
npm install
npm run dev
```

Runs at `http://localhost:3003` by default.

### Build

```bash
npm run build
```

---

## 🔗 Using from the Host

### 1) Host provides data (preferred)

```tsx
<RemoteLoader
  scope="reportingApp"
  module="./ReportDashboard"
  fallback={<div>Loading reports…</div>}
  render={({ Component }) => (
    <Component bookings={allBookingsFromReduxOrAPI} />
  )}
/>
```

### 2) Self‑contained (demo)

```tsx
<RemoteLoader
  scope="reportingApp"
  module="./ReportDashboard"
  render={({ Component }) => <Component dataSource="local" />}
/>
```

---

## 🚀 Deployment Simulation

* Publish this app’s `remoteEntry.js` independently.
* Update host `remotes.json` with the URL (no host rebuild).
* Refresh host → new dashboard version is consumed.

---

## 🧪 Troubleshooting

* **Blank charts / NaN:** Validate date parsing and guard against empty arrays.
* **React hook/duplicate React error:** Align `react`/`react‑dom` versions and mark as singletons across MFEs.
* **Performance with large arrays:** Memoize expensive aggregations; pre‑bucket by day; virtualize long tables if added.
* **Type mismatch:** Ensure `Booking` type matches booking‑app output (see above shape).

---

## ✅ Assessment Checklist (Reporting App)

* [x] Exposes `ReportDashboard`
* [x] Accepts host‑provided data or uses local source
* [x] KPIs + multi‑chart dashboard with filters
* [x] Graceful empty state UI
* [x] Works standalone on its own port
* [x] Ready for deployment simulation

---

## 📜 License

MIT (or company default)
