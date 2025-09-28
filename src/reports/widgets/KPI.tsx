import React from "react";

type Props = {
    label: string;
    value: string | number;
    diff?: number; // +/-
};

export default function KPI({ label, value, diff }: Props) {

    const isUp = (diff ?? 0) >= 0;
    return (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
            <div className="text-sm text-teal-200/80">{label}</div>
            <div className="mt-1 text-2xl font-semibold text-white">{value}</div>
            {/* {typeof diff === "number" && (
                <div className={`mt-1 text-sm ${isUp ? "text-emerald-300" : "text-rose-300"}`}>
                    {isUp ? "▲" : "▼"} {Math.abs(diff)}%
                </div>
            )} */}
        </div>
    );
}
