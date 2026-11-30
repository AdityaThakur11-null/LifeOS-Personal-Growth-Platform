"use client";

import { useRouter } from "next/navigation";
import Icon from "../Icon";
import { useAuth } from "../Providers";

export default function DemoButton({ className = "btn btn--ghost btn--lg" }: { className?: string }) {
  const { enterDemo } = useAuth();
  const router = useRouter();
  return (
    <button className={className} onClick={() => { enterDemo(); router.push("/dashboard"); }}>
      <Icon name="sparkles" size={18} /> Explore the demo
    </button>
  );
}
