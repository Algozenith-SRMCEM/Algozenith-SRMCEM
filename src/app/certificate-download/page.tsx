"use client";

import { useState } from "react";

export default function Download() {
  const [message,set] = useState("");
  return (
    <section className="mx-auto max-w-xl space-y-5 p-8">
      <h1 className="text-3xl font-bold">Private certificate</h1>
      <p>Use the link from your email within seven days. Keep the link private.</p>
      <button className="bg-brand px-5 py-3 font-bold" onClick={async () => {
        try {
          const response = await fetch("/api/certificate",{method:"POST",body:location.hash.slice(1)});
          if (!response.ok) return set("This link has expired or is unavailable. Contact the chapter.");
          const a = document.createElement("a");
          a.href = URL.createObjectURL(await response.blob());
          a.download = "certificate.pdf";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href),60000);
        } catch { set("Check your connection and try again."); }
      }}>Download PDF</button>
      <p role="status">{message}</p>
    </section>
  );
}
