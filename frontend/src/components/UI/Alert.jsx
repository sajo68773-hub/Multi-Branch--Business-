import React from "react";

export default function Alert({ type = "error", message }) {
  if (!message) return null;
  const styles = type === "error" ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-emerald-50 text-emerald-700 border-emerald-200";
  return <div className={`rounded-md border px-3 py-2 text-sm ${styles}`}>{message}</div>;
}
