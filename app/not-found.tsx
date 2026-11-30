import Link from "next/link";
import Brand from "@/components/Brand";

export default function NotFound() {
  return (
    <main className="splash">
      <Brand />
      <h1 className="splash__code">404</h1>
      <p className="splash__text">This page is off the roadmap. The link may be old, or the address mistyped.</p>
      <Link href="/dashboard" className="btn btn--primary">Back to dashboard</Link>
    </main>
  );
}
