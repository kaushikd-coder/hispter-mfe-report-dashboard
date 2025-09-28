import React from "react";
import ReportDashboard from "./reports/ReportDashboard";


export default function App() {
    return (
        <div className="min-h-screen p-6 text-teal-50 ">
            <div className="mx-auto max-w-7xl">
                <header className="mb-6 flex items-center justify-between">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Reporting – Dev Preview
                    </h1>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-sm">
                        remote: reportingApp ./ReportDashboard
                    </span>
                </header>
                <ReportDashboard />
            </div>
        </div>
    );
}
