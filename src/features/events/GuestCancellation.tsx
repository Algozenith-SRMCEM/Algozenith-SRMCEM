"use client";

import { useState } from "react";
import { cancelRegistration } from "./actions";

export function GuestCancellation() {
  const [result, setResult] = useState("");
  return (
    <details className="mt-5">
      <summary>Cancel a guest registration</summary>
      <form className="mt-3 space-y-3" action={async data => {
        const receipt = String(data.get("receipt")).trim();
        if (confirm("Cancel the registration associated with this receipt?")) {
          setResult((await cancelRegistration(receipt.split(".")[0], receipt)).message);
        }
      }}>
        <label>Private cancellation receipt<input name="receipt" className="input" required maxLength={101} /></label>
        <button className="underline">Cancel registration</button>
        <p role="status">{result}</p>
      </form>
    </details>
  );
}
