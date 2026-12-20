"use client";

export default function DashboardError() {
  return (
    <div role="alert" className="space-y-4 border border-ink bg-white p-6">
      <h1 className="text-2xl font-bold">Your records couldn’t load</h1>
      <p>Check your connection and try again. If this continues, contact the chapter.</p>
      <button className="border border-ink bg-brand px-5 py-3" onClick={() => window.location.reload()}>Try again</button>
    </div>
  );
}
