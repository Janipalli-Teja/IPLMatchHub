"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Caught error:", error);
  }, [error]);

  return (
    <div className="error-state">
      <h2>Stumped! Something went wrong.</h2>
      <p style={{ marginTop: '1rem', marginBottom: '2rem' }}>We encountered an error fetching the delivery.</p>
      <button
        onClick={() => reset()}
        style={{
          background: "var(--accent)",
          color: "#fff",
          border: "none",
          padding: "0.75rem 1.5rem",
          borderRadius: "8px",
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        Try Again
      </button>
    </div>
  );
}
