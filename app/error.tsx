"use client";

import Brand from "@/components/Brand";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="splash">
      <Brand />
      <h1 className="splash__code">Oops</h1>
      <p className="splash__text">Something went wrong while loading this page. Your data is safe in this browser. Try again.</p>
      <button className="btn btn--primary" onClick={reset}>Try again</button>
    </main>
  );
}
