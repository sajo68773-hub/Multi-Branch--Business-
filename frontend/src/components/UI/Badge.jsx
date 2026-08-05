import React from "react";

const TONES = {
  green: "bg-emerald-100 text-emerald-700",
  red: "bg-rose-100 text-rose-700",
  amber: "bg-amber-100 text-amber-700",
  slate: "bg-slate-100 text-slate-700",
  blue: "bg-blue-100 text-blue-700",
};

export default function Badge({ tone = "slate", children }) {
  return <span className={`badge ${TONES[tone]}`}>{children}</span>;
}
